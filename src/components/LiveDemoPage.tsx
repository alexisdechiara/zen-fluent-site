import type { CSSProperties } from "react";
import aurora from "../assets/demo/aurora.webp";
import type { DemoTab } from "../data/liveDemo";
import { useLang } from "../i18n";

/* Zen Fluent's own icons (core/icons), and brand icons from Simple Icons
 * (CC0): drawn inline, so they take the color of the text. */
const icons = import.meta.glob<string>("../assets/demo/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function Glyph({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={`ld-glyph ${className}`}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: icons[`../assets/demo/${name}.svg`] }}
    />
  );
}

export function Favicon({ tab }: { tab: DemoTab }) {
  if (tab.kind === "search") return <Glyph name="find" />;
  if (!tab.icon) return <span className="ld-favicon" aria-hidden />;
  return (
    <span className="ld-brand" style={{ color: tab.color }}>
      <Glyph name={`brand-${tab.icon}`} />
    </span>
  );
}

const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => <i key={i} />);

/** The page of a tab: drawings, except the Aurora site's own buttons. */
export function LiveDemoPage({
  tab,
  onOpen,
}: {
  tab: DemoTab;
  onOpen: (id: string) => void;
}) {
  const { t } = useLang();

  if (tab.kind === "aurora")
    return (
      <div className="ld-site ld-aurora">
        <div className="ld-aurora__nav">
          <span className="ld-favicon" /> <b>Aurora</b>
        </div>
        <p className="ld-aurora__title">
          {t("Northern lights, visible", "Des aurores boréales, visibles")}{" "}
          <em>{t("tonight", "ce soir")}</em>
        </p>
        <button type="button" onClick={() => onOpen("map")}>
          {t("Open the sky map", "Ouvrir la carte du ciel")}
        </button>
        <img src={aurora} alt="" draggable={false} />
      </div>
    );

  if (tab.kind === "map")
    return (
      <div className="ld-site ld-map">
        <p>{t("Sky map, 11 pm", "Carte du ciel, 23 h")}</p>
        <button type="button" onClick={() => onOpen("aurora")}>
          {t("Back to the forecast", "Retour aux prévisions")}
        </button>
      </div>
    );

  if (tab.kind === "article")
    return (
      <div className="ld-site ld-article">
        <p className="ld-article__title">
          {t("Northern lights", "Aurore polaire")}
        </p>
        <img src={aurora} alt="" draggable={false} />
        <div className="ld-lines">{lines(9)}</div>
      </div>
    );

  if (tab.kind === "search")
    return (
      <div className="ld-site ld-search">
        <p className="ld-search__query">{tab.title}</p>
        <p>
          {t(
            "This is a demo: nothing was searched or sent.",
            "C'est une démo : rien n'a été cherché ni envoyé.",
          )}
        </p>
        <div className="ld-lines">{lines(8)}</div>
      </div>
    );

  return (
    <div
      className="ld-site ld-app"
      style={{ "--brand": tab.color ?? "#59636e" } as CSSProperties}>
      <div className="ld-app__head">
        <Favicon tab={{ ...tab, color: "#fff" }} /> <b>{tab.title}</b>
      </div>
      <div className="ld-app__grid">{lines(9)}</div>
    </div>
  );
}
