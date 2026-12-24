import { useEffect, useRef, useState } from "react";
import {
  FullScreenMaximize20Regular,
  Pause20Regular,
  Play20Regular,
  Speaker220Regular,
  SpeakerMute20Regular,
} from "@fluentui/react-icons";
import type { Film } from "../data/films";
import { localize, useLang } from "../i18n";
import { reducedMotion } from "../motion";

/** No film starts by itself for readers who asked for less motion or data. */
export const canAutoplay = () =>
  !reducedMotion() &&
  !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** iPhones only open a video full screen through this method. */
type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * One film, without sound until asked. Nothing is downloaded before it plays,
 * and it only plays while on screen. The still stands in for a film that has
 * not started, is slow to come (styles.css), or failed.
 */
export function FilmPlayer({
  film: item,
  playing,
  onPlayingChange,
  onProgress,
  onEnded,
}: {
  film: Film;
  /** What the reader wants; off screen, the film waits. */
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  /** From 0 to 1. */
  onProgress?: (done: number) => void;
  /** Without it, the film loops. */
  onEnded?: () => void;
}) {
  const { lang, t } = useLang();
  const film = localize(item, lang);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.4 },
    );
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setReady(false);
    setFailed(false);
  }, [film.id]);

  const run = playing && visible;
  useEffect(() => {
    if (run) setStarted(true);
  }, [run]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!run) {
      el.pause();
      return;
    }
    el.play().catch((error: DOMException) => {
      // The browser refused: the key offers to play. A film changed
      // meanwhile (AbortError) is not a refusal.
      if (error.name === "NotAllowedError") onPlayingChange(false);
    });
  }, [run, started, film.id, onPlayingChange]);

  const playLabel = playing
    ? t("Pause", "Mettre en pause")
    : t("Play", "Lancer la vidéo");
  const soundLabel = muted
    ? t("Turn the sound on", "Activer le son")
    : t("Turn the sound off", "Couper le son");
  const fullLabel = t("Full screen", "Plein écran");

  return (
    <div className="film" ref={frame}>
      {!ready && (
        <img
          key={film.id}
          className={`film__still${started && !failed ? " is-waiting" : ""}`}
          src={`/films/${film.id}.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
        />
      )}
      {started && (
        <video
          key={film.id}
          ref={video}
          className={`film__video${ready ? " is-ready" : ""}`}
          src={`/films/${film.id}.mp4`}
          aria-label={`${film.name}. ${film.text}`}
          width={1600}
          height={900}
          muted={muted}
          loop={!onEnded}
          playsInline
          onLoadedData={() => setReady(true)}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            onProgress?.(el.duration ? el.currentTime / el.duration : 0);
          }}
          onEnded={onEnded}
          onError={() => setFailed(true)}
        />
      )}
      {!started && !playing && (
        <button
          type="button"
          className="film__start"
          onClick={() => onPlayingChange(true)}
          aria-label={`${t("Play the film", "Lancer la vidéo")}${t(": ", " : ")}${film.name}`}>
          <span aria-hidden>
            <Play20Regular />
          </span>
        </button>
      )}
      {started && !failed && (
        <div className="film__keys">
          <button
            type="button"
            onClick={() => onPlayingChange(!playing)}
            aria-label={playLabel}
            title={playLabel}>
            {playing ? <Pause20Regular /> : <Play20Regular />}
          </button>
          <button
            type="button"
            onClick={() => setMuted((v) => !v)}
            aria-label={soundLabel}
            title={soundLabel}>
            {muted ? <SpeakerMute20Regular /> : <Speaker220Regular />}
          </button>
          <button
            type="button"
            onClick={() => {
              const el = video.current as AppleVideo | null;
              if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
              else el?.webkitEnterFullscreen?.();
            }}
            aria-label={fullLabel}
            title={fullLabel}>
            <FullScreenMaximize20Regular />
          </button>
        </div>
      )}
    </div>
  );
}

/** A film on its own, in the docs: it waits for the reader. */
export function SingleFilm({ film }: { film: Film }) {
  const [playing, setPlaying] = useState(false);
  return (
    <FilmPlayer film={film} playing={playing} onPlayingChange={setPlaying} />
  );
}
