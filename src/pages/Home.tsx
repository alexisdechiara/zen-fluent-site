import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight16Regular,
  Checkmark16Regular,
  ChevronRight16Regular,
  Code20Regular,
} from "@fluentui/react-icons";
import { LiveDemo } from "../components/LiveDemo";
import { DownloadButton } from "../components/DownloadButton";
import { CompareSlider } from "../components/CompareSlider";
import { CopyField } from "../components/CopyField";
import { InstallerDemo } from "../components/InstallerDemo";
import { localize, useLang } from "../i18n";
import { ModBadge } from "../components/ModBadge";
import { Reveal } from "../components/Reveal";
import { releases } from "../data/changelog";
import { compare } from "../data/compare";
import type { Mod } from "../data/features";
import settings from "../data/settings.json";
import { shot } from "../shot";
import {
  ENHANCED_URL,
  MICA_URL,
  REPO,
  SINE_URL,
  VERSION,
  ZEN_MIN_VERSION,
  ZEN_VERSION,
  ZEN_URL,
} from "../data/site";
import { useTheme } from "../theme";

/** A heading in two parts: the claim, then what follows it on its own line. */
function SplitHeading({ lead, rest }: { lead: string; rest: string }) {
  return (
    <>
      {lead} <span className="heading-rest">{rest}</span>
    </>
  );
}

/** Zen Fluent as it runs, one capture per place (public/shots). The live demo
 * and the Features page explain; these show. */
const gallery: {
  image: string;
  caption: string;
  alt: string;
  group: string;
  fr: { caption: string; alt: string };
}[] = [
  {
    image: "edge-light",
    caption: "The Microsoft Edge style",
    alt: "Zen in the Microsoft Edge style: a pill address bar, white cards for the Essentials and the selected tab",
    group: "look",
    fr: {
      caption: "Le style Microsoft Edge",
      alt: "Zen dans le style Microsoft Edge : barre d'adresse en pilule, cartes blanches pour les Essentials et l'onglet sélectionné",
    },
  },
  {
    image: "urlbar-dark",
    caption: "The floating URL bar",
    alt: "The URL bar open over a dimmed page, with its results in WinUI rows",
    group: "urlbar",
    fr: {
      caption: "La barre d'adresse flottante",
      alt: "La barre d'adresse ouverte sur une page assombrie, avec ses résultats en lignes WinUI",
    },
  },
  {
    image: "split-light",
    caption: "Two pages side by side",
    alt: "A split view of two Wikipedia pages, the active one outlined in the accent color",
    group: "window",
    fr: {
      caption: "Deux pages côte à côte",
      alt: "Une vue partagée de deux pages de Wikipédia, celle qui est active entourée de la couleur d'accent",
    },
  },
  {
    image: "library-dark",
    caption: "Quick Settings, in Zen's Library",
    alt: "Zen's Library open on Enhanced's Quick Settings, with its presets",
    group: "settings",
    fr: {
      caption: "Les Paramètres rapides, dans la Bibliothèque de Zen",
      alt: "La Bibliothèque de Zen ouverte sur les Paramètres rapides d'Enhanced, avec ses préréglages",
    },
  },
];

const mods: {
  mod: Mod;
  lead: string;
  rest: string;
  text: string;
  points: string[];
  link: string;
  linkLabel: string;
  image: string;
  alt: string;
  fr: {
    lead: string;
    rest: string;
    text: string;
    points: string[];
    linkLabel: string;
    alt: string;
  };
}[] = [
  {
    mod: "core",
    lead: "Zen Fluent.",
    rest: "The whole look, in CSS.",
    text: "It applies as soon as Sine installs it, on Windows, Linux and macOS, and every part of it has its settings.",
    points: [
      `${settings.core} settings, each with a default that works`,
      "Your accent, corners and density",
      "Any area can keep Zen's own look",
      "Little Zen in four looks",
    ],
    link: "/docs/features?mod=core",
    linkLabel: "Zen Fluent's features",
    image: "acrylic-dark",
    alt: "Zen Fluent in dark mode, with the Acrylic material and an orange accent",
    fr: {
      lead: "Zen Fluent.",
      rest: "Tout le style, en CSS.",
      text: "Il s'applique dès que Sine l'installe, sous Windows, Linux et macOS, et chaque partie a ses réglages.",
      points: [
        `${settings.core} réglages, prêts à l'emploi par défaut`,
        "Votre accent, vos coins et votre densité",
        "Chaque zone peut garder le style de Zen",
        "Little Zen en quatre styles",
      ],
      linkLabel: "Les fonctions de Zen Fluent",
      alt: "Zen Fluent en mode sombre, avec le matériau Acrylic et un accent orange",
    },
  },
  {
    mod: "enhanced",
    lead: "Zen Fluent Enhanced.",
    rest: "What CSS cannot do.",
    text: "Optional features on top of the look. It installs Zen Fluent with it, and almost every extra has its own switch.",
    points: [
      `A settings page, and ${settings.enhanced} settings more`,
      "Site color, adaptive accent",
      "Hover cards, Ctrl+Tab as Alt+Tab",
      "Tab archiving, sleeping tabs",
      "Snap layouts, focus sessions",
      "Downloads, VPN and private session cards",
    ],
    link: "/docs/features?mod=enhanced",
    linkLabel: "What Enhanced adds",
    image: "settings-window",
    alt: "Zen Fluent Enhanced's page in Zen's settings window",
    fr: {
      lead: "Zen Fluent Enhanced.",
      rest: "Ce que le CSS ne sait pas faire.",
      text: "Des fonctions optionnelles en plus du style. Il installe Zen Fluent avec lui, et presque chaque extra a son interrupteur.",
      points: [
        `Une page de paramètres, et ${settings.enhanced} réglages de plus`,
        "Couleur du site, accent adaptatif",
        "Cartes de survol, Ctrl+Tab comme Alt+Tab",
        "Archivage des onglets, onglets en veille",
        "Dispositions d'ancrage, sessions de concentration",
        "Cartes de téléchargement, VPN et session privée",
      ],
      linkLabel: "Ce qu'ajoute Enhanced",
      alt: "La page de Zen Fluent Enhanced dans la fenêtre de paramètres de Zen",
    },
  },
];

export function Home() {
  const { theme } = useTheme();
  const { lang, t, date: formatDate } = useLang();
  const pair = compare[theme] ?? compare.light;
  const [compareMissing, setCompareMissing] = useState(false);

  return (
    <>
      <section className="hero">
        <div className="container hero__split">
          <h1 className="rise">
            {t("The Windows\u00a011 look", "Le style de Windows\u00a011")}{" "}
            <span className="heading-rest">
              {t("for Zen Browser", "pour Zen Browser")}
            </span>
          </h1>
          <div className="hero__aside rise" style={{ animationDelay: "80ms" }}>
            <p className="hero__lead">
              {t(
                "Zen Fluent redraws every part of Zen with Windows' own design: Mica and Acrylic backgrounds, WinUI controls, Fluent icons. Or the Microsoft Edge look.",
                "Zen Fluent redessine chaque partie de Zen avec le design de Windows : fonds Mica et Acrylic, contrôles WinUI, icônes Fluent. Ou le style de Microsoft Edge.",
              )}
            </p>
            <div className="hero__actions">
              <DownloadButton
                className="button--large"
                label={t("Download for Windows", "Télécharger pour Windows")}
              />
              <Link className="button button--large" to={{ hash: "#install" }}>
                {t("Linux, macOS, by hand", "Linux, macOS, à la main")}
              </Link>
            </div>
            <p className="hero__note">
              {t(
                `v${VERSION} · Zen ${ZEN_MIN_VERSION} to ${ZEN_VERSION} · Free and open source`,
                `v${VERSION} · Zen ${ZEN_MIN_VERSION} à ${ZEN_VERSION} · Gratuit et open source`,
              )}
            </p>
          </div>
        </div>
        <div className="hero__window rise" style={{ animationDelay: "160ms" }}>
          <div className="aurora" aria-hidden />
          <div className="container hero__window-inner">
            <LiveDemo />
          </div>
        </div>
      </section>

      {!compareMissing && (
        <section className="section" aria-labelledby="compare-title">
          <div className="container">
            <div className="section-head section-head--center">
              <h2 id="compare-title">
                <SplitHeading
                  lead={t("Same Zen.", "Le même Zen.")}
                  rest={t("Drawn by Windows.", "Dessiné par Windows.")}
                />
              </h2>
              <p className="section-head__lead">
                {t(
                  "Not a new color scheme: WinUI's own rules for materials, controls, corners and motion. Drag the handle to compare the same window with and without Zen Fluent.",
                  "Pas une simple palette de couleurs : les règles de WinUI pour les matériaux, les contrôles, les coins et le mouvement. Glissez la poignée pour comparer la même fenêtre avec et sans Zen Fluent.",
                )}
              </p>
            </div>
            <Reveal className="compare-wrap">
              <CompareSlider
                key={theme}
                start={3}
                width={pair.width}
                height={pair.height}
                before={{
                  src: pair.before,
                  label: "Zen",
                  alt: t(
                    "Zen Browser with its default look",
                    "Zen Browser avec son style par défaut",
                  ),
                }}
                after={{
                  src: pair.after,
                  label: "Zen + Zen Fluent",
                  alt: t(
                    "The same window with Zen Fluent",
                    "La même fenêtre avec Zen Fluent",
                  ),
                }}
                onMissing={() => setCompareMissing(true)}
              />
              <ul className="compare-notes">
                <li>
                  {t(
                    "WinUI text box URL bar",
                    "Barre d'adresse en zone de texte WinUI",
                  )}
                </li>
                <li>
                  {t(
                    "Accent pill on the selected tab",
                    "Pilule d'accent sur l'onglet sélectionné",
                  )}
                </li>
                <li>{t("Fluent icons", "Icônes Fluent")}</li>
                <li>
                  {t(
                    "WinUI cards for Essentials",
                    "Essentials en cartes WinUI",
                  )}
                </li>
              </ul>
            </Reveal>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="gallery-title">
        <div className="container">
          <div className="section-head section-head--split">
            <h2 id="gallery-title">
              <SplitHeading
                lead={t("Not a mockup.", "Pas une maquette.")}
                rest={t("Zen, as it runs.", "Zen, tel qu'il tourne.")}
              />
            </h2>
            <Link className="button" to="/mods">
              {t("See the features", "Voir les fonctions")}{" "}
              <ArrowRight16Regular />
            </Link>
          </div>
          <ul className="gallery">
            {gallery.map((entry, i) => {
              const item = localize(entry, lang);
              return (
                <Reveal as="li" key={entry.image} delay={(i % 2) * 60}>
                  <Link
                    className="gallery__item"
                    to={`/docs/features/${item.group}`}>
                    <img
                      {...shot(
                        `/shots/${item.image}.webp`,
                        "(max-width: 760px) 100vw, 600px",
                      )}
                      alt={item.alt}
                      width={1280}
                      height={800}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="gallery__caption">
                      {item.caption} <ChevronRight16Regular aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        className="section"
        aria-label={t("The two mods", "Les deux mods")}>
        <div className="container feature-rows">
          {mods.map((entry, i) => {
            const item = localize(entry, lang);
            return (
              <Reveal
                key={entry.mod}
                className={`feature-row-split${i % 2 ? " is-flipped" : ""}`}>
                <div className="feature-row-split__text">
                  <ModBadge mod={item.mod} />
                  <h2>
                    <SplitHeading lead={item.lead} rest={item.rest} />
                  </h2>
                  <p>{item.text}</p>
                  <ul className="capabilities">
                    {item.points.map((point) => (
                      <li key={point}>
                        <Checkmark16Regular aria-hidden /> {point}
                      </li>
                    ))}
                  </ul>
                  <Link className="link-arrow" to={item.link}>
                    {item.linkLabel} <ChevronRight16Regular />
                  </Link>
                </div>
                <figure className="product-crop">
                  <img
                    {...shot(
                      `/shots/${item.image}.webp`,
                      "(max-width: 860px) 100vw, 700px",
                    )}
                    alt={item.alt}
                    width={1280}
                    height={800}
                    loading="lazy"
                  />
                </figure>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="latest-title">
        <div className="container">
          <div className="section-head section-head--split">
            <h2 id="latest-title">
              <SplitHeading
                lead={t("The latest.", "Les dernières versions.")}
                rest={t(
                  "One version for both mods.",
                  "Une version pour les deux mods.",
                )}
              />
            </h2>
            <Link className="button" to="/changelog">
              {t("Changelog", "Nouveautés")} <ArrowRight16Regular />
            </Link>
          </div>
          <ul className="releases-row">
            {releases.slice(0, 3).map((release) => (
              <li key={release.version}>
                <Link
                  className="release-note"
                  to={{ pathname: "/changelog", hash: `#v${release.version}` }}>
                  <time dateTime={release.date}>
                    {formatDate(release.date)}
                  </time>
                  <h3>Version {release.version}</h3>
                  <ul className="release-note__news" lang="en">
                    {release.news.map((title) => (
                      <li key={title}>{title}</li>
                    ))}
                  </ul>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="install" aria-labelledby="install-title">
        <div className="container">
          <Reveal className="install-panel">
            <div className="install-panel__cell install-panel__intro">
              <h2 id="install-title">
                <SplitHeading
                  lead={t(
                    "Install in two minutes.",
                    "Installé en deux minutes.",
                  )}
                  rest={t(
                    "On Windows, Linux and macOS.",
                    "Sous Windows, Linux et macOS.",
                  )}
                />
              </h2>
              <ul className="install-panel__facts">
                <li>
                  <strong>
                    {t(
                      `Zen ${ZEN_MIN_VERSION} or later`,
                      `Zen ${ZEN_MIN_VERSION} ou plus récent`,
                    )}
                  </strong>
                  {t(
                    "Zen Browser or Zen Twilight.",
                    "Zen Browser ou Zen Twilight.",
                  )}
                </li>
                <li>
                  <strong>
                    {t("Mica on Windows 11", "Mica sous Windows 11")}
                  </strong>
                  {t(
                    <>
                      Optional: the see-through window comes from{" "}
                      <a href={MICA_URL}>Mica For Everyone</a>.{" "}
                      <Link to="/docs/install#mica">How to set it up</Link>
                    </>,
                    <>
                      Facultatif : la transparence vient de{" "}
                      <a href={MICA_URL}>Mica For Everyone</a>.{" "}
                      <Link to="/docs/install#mica">Comment le régler</Link>
                    </>,
                  )}
                </li>
                <li>
                  <strong>{t("Blur on Linux", "Flou sous Linux")}</strong>
                  {t(
                    <>
                      Optional: your desktop's own.{" "}
                      <Link to="/docs/install#linux">How to turn it on</Link>
                    </>,
                    <>
                      Facultatif : celui de votre bureau.{" "}
                      <Link to="/docs/install#linux">Comment l'activer</Link>
                    </>,
                  )}
                </li>
                <li>
                  <strong>{t("Your other mods", "Vos autres mods")}</strong>
                  <Link to="/mods#compatible">
                    {t(
                      "Which ones work with it",
                      "Lesquels fonctionnent avec lui",
                    )}
                  </Link>
                  .
                </li>
              </ul>
            </div>

            <div className="install-panel__cell">
              <InstallerDemo />
              <h3>{t("The installer", "L'installateur")}</h3>
              <p className="install-panel__kind">
                {t("Recommended on Windows", "Recommandé sous Windows")}
              </p>
              <ol className="install__steps">
                <li>
                  {t(
                    "Download it, close Zen, then run it. It is not signed yet: if Windows warns you, More info › Run anyway.",
                    "Téléchargez-le, fermez Zen, puis lancez-le. Il n'est pas encore signé : si Windows vous avertit, Informations complémentaires › Exécuter quand même.",
                  )}
                </li>
                <li>
                  {t(
                    "Pick Zen Browser or Zen Twilight, then a profile.",
                    "Choisissez Zen Browser ou Zen Twilight, puis un profil.",
                  )}
                </li>
                <li>
                  {t(
                    "Pick Zen Fluent Enhanced (recommended: the look and its extras) or Zen Fluent alone, then Install.",
                    "Choisissez Zen Fluent Enhanced (recommandé : le style et ses extras) ou Zen Fluent seul, puis Installer.",
                  )}
                </li>
              </ol>
              <DownloadButton
                label={t(
                  "Download ZenFluentSetup.exe",
                  "Télécharger ZenFluentSetup.exe",
                )}
              />
              <p className="install__note">
                {t(
                  "Windows 10 and 11. It also installs Sine, the mod manager for Zen.",
                  "Windows 10 et 11. Il installe aussi Sine, le gestionnaire de mods de Zen.",
                )}{" "}
                <Link to="/docs/install#what-it-does">
                  {t("What it does", "Ce qu'il fait")}
                </Link>
                {" · "}
                <Link to="/docs/install#uninstall">
                  {t("Uninstall", "Désinstaller")}
                </Link>
              </p>
            </div>

            <div className="install-panel__cell">
              <span className="icon-tile" aria-hidden>
                <Code20Regular />
              </span>
              <h3>{t("By hand, with Sine", "À la main, avec Sine")}</h3>
              <p className="install-panel__kind">
                {t("Windows, Linux and macOS", "Windows, Linux et macOS")}
              </p>
              <ol className="install__steps">
                <li>
                  {t(
                    <>
                      Install <a href={ZEN_URL}>Zen Browser</a>, then{" "}
                      <a href={SINE_URL}>Sine</a>.
                    </>,
                    <>
                      Installez <a href={ZEN_URL}>Zen Browser</a>, puis{" "}
                      <a href={SINE_URL}>Sine</a>.
                    </>,
                  )}
                </li>
                <li>
                  {t(
                    "Zen settings › Sine Mods (since Zen 1.25, under More Settings) › install from GitHub:",
                    "Paramètres de Zen › Sine Mods (depuis Zen 1.25, sous More Settings) › installer depuis GitHub :",
                  )}
                  <CopyField
                    value={REPO}
                    label={t(
                      "the Zen Fluent address",
                      "l'adresse de Zen Fluent",
                    )}
                  />
                </li>
                <li>
                  {t(
                    <>
                      Gear on Zen Fluent's card ›{" "}
                      <strong>Allow the mod's icons</strong>.
                    </>,
                    <>
                      Engrenage de la carte de Zen Fluent ›{" "}
                      <strong>Allow the mod's icons</strong>.
                    </>,
                  )}
                </li>
              </ol>
              <details className="install__more">
                <summary>
                  {t("Add Zen Fluent Enhanced", "Ajouter Zen Fluent Enhanced")}
                </summary>
                <p>
                  {t(
                    <>
                      First check{" "}
                      <strong>
                        Enable installing JS from unofficial sources
                      </strong>{" "}
                      in Sine's settings, then install this address and restart
                      Zen:
                    </>,
                    <>
                      Cochez d'abord{" "}
                      <strong>
                        Enable installing JS from unofficial sources
                      </strong>{" "}
                      dans les réglages de Sine, puis installez cette adresse et
                      redémarrez Zen :
                    </>,
                  )}
                </p>
                <CopyField
                  value={ENHANCED_URL}
                  label={t(
                    "the Zen Fluent Enhanced address",
                    "l'adresse de Zen Fluent Enhanced",
                  )}
                />
              </details>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
