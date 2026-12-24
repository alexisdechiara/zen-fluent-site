import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight16Regular } from "@fluentui/react-icons";
import type { Chapter } from "../data/films";
import { localize, useLang } from "../i18n";
import { canAutoplay, FilmPlayer } from "./FilmPlayer";
import { Reveal } from "./Reveal";

/** A claim, a film, and under it the films of the chapter: each plays in
 * turn, or when picked. */
export function FilmChapter({ chapter: item }: { chapter: Chapter }) {
  const { lang, t } = useLang();
  const chapter = localize(item, lang);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(canAutoplay);
  const list = useRef<HTMLUListElement>(null);

  const setProgress = (done: number) =>
    list.current?.style.setProperty("--done", String(done));
  const show = (next: number) => {
    setProgress(0);
    setIndex(next);
  };

  return (
    <section
      className="section chapter"
      aria-labelledby={`chapter-${chapter.id}`}>
      <div className="container">
        <div className="claim">
          <h2 id={`chapter-${chapter.id}`}>
            {chapter.lead} <span>{chapter.rest}</span>
          </h2>
          <Link className="link-arrow" to={chapter.link}>
            {chapter.linkLabel} <ChevronRight16Regular aria-hidden />
          </Link>
        </div>
        <Reveal>
          <FilmPlayer
            film={chapter.films[index]}
            playing={playing}
            onPlayingChange={setPlaying}
            onProgress={setProgress}
            onEnded={() => show((index + 1) % chapter.films.length)}
          />
          <ul
            className="chapter__films"
            ref={list}
            style={{ "--count": chapter.films.length } as React.CSSProperties}
            aria-label={t("Films", "Vidéos")}>
            {chapter.films.map((entry, i) => {
              const film = localize(entry, lang);
              return (
                <li key={film.id}>
                  <button
                    type="button"
                    className="chapter__film"
                    aria-pressed={i === index}
                    onClick={() => {
                      if (i !== index) show(i);
                      setPlaying(true);
                    }}>
                    <strong>{film.name}</strong>
                    <span>{film.text}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
