import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight16Regular,
  ChevronRight16Regular,
  Code20Regular,
} from "@fluentui/react-icons";
import { LiveDemo } from "../components/LiveDemo";
import { FilmChapter } from "../components/FilmChapter";
import { DownloadButton } from "../components/DownloadButton";
import { CompareSlider } from "../components/CompareSlider";
import { CopyField } from "../components/CopyField";
import { InstallerDemo } from "../components/InstallerDemo";
import { localize, useLang } from "../i18n";
import { Reveal } from "../components/Reveal";
import { releases } from "../data/changelog";
import { chapters } from "../data/films";
import { compare } from "../data/compare";
import type { Mod } from "../data/features";
import settings from "../data/settings.json";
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

/** The two mods side by side: what tells them apart. */
const mods: {
  mod: Mod;
  name: string;
  text: string;
  facts: [string, string][];
  link: string;
  linkLabel: string;
  fr: { text: string; facts: [string, string][]; linkLabel: string };
}[] = [
  {
    mod: "core",
    name: "Zen Fluent",
    text: "The whole look, for every part of Zen. Any area can keep Zen's own.",
    facts: [
      ["Made of", "CSS only"],
      ["Settings", `${settings.core}, each with a default that works`],
      ["Once installed", "The look applies at once"],
    ],
    link: "/docs/features?mod=core",
    linkLabel: "Zen Fluent's features",
    fr: {
      text: "Tout le style, pour chaque partie de Zen. Chaque zone peut garder celui de Zen.",
      facts: [
        ["Composition", "Du CSS, rien d'autre"],
        ["Réglages", `${settings.core}, prêts à l'emploi par défaut`],
        ["Une fois installé", "Le style s'applique aussitôt"],
      ],
      linkLabel: "Les fonctions de Zen Fluent",
    },
  },
  {
    mod: "enhanced",
    name: "Zen Fluent Enhanced",
    text: "What CSS cannot do: cards, layouts, sessions and a settings page. It brings Zen Fluent with it.",
    facts: [
      ["Made of", "JavaScript, on top of Zen Fluent"],
      ["Settings", `${settings.enhanced} more`],
      ["Once installed", "Turn on the extras you want, one by one"],
    ],
    link: "/docs/features?mod=enhanced",
    linkLabel: "What Enhanced adds",
    fr: {
      text: "Ce que le CSS ne sait pas faire : cartes, dispositions, sessions et une page de paramètres. Il installe Zen Fluent avec lui.",
      facts: [
        ["Composition", "Du JavaScript, par-dessus Zen Fluent"],
        ["Réglages", `${settings.enhanced} de plus`],
        ["Une fois installé", "Activez les extras voulus, un par un"],
      ],
      linkLabel: "Ce qu'ajoute Enhanced",
    },
  },
];

export function Home() {
  const { theme } = useTheme();
  const { lang, t, date: formatDate } = useLang();
  const pair = compare[theme] ?? compare.light;
  const [compareMissing, setCompareMissing] = useState(false);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero__head">
          <h1 className="rise">
            {t("The Windows\u00a011 look", "Le style de Windows\u00a011")}
            <br />
            {t("for Zen Browser", "pour Zen Browser")}
          </h1>
          <p className="hero__lead rise" style={{ animationDelay: "60ms" }}>
            {t(
              "Zen Fluent redraws every part of Zen with Windows' own design: Mica and Acrylic backgrounds, WinUI controls, Fluent icons. Or the Microsoft Edge look.",
              "Zen Fluent redessine chaque partie de Zen avec le design de Windows : fonds Mica et Acrylic, contrôles WinUI, icônes Fluent. Ou le style de Microsoft Edge.",
            )}
          </p>
          <div className="hero__row rise" style={{ animationDelay: "120ms" }}>
            <div className="hero__actions">
              <DownloadButton
                className="button--large"
                label={t("Download for Windows", "Télécharger pour Windows")}
              />
              <Link className="button button--large" to={{ hash: "#install" }}>
                {t("Linux, macOS, by hand", "Linux, macOS, à la main")}
              </Link>
            </div>
            <Link className="hero__news" to="/changelog">
              <strong>{VERSION}</strong>
              <span>
                {t(
                  `Zen ${ZEN_MIN_VERSION} to ${ZEN_VERSION}, free and open source`,
                  `Zen ${ZEN_MIN_VERSION} à ${ZEN_VERSION}, gratuit et open source`,
                )}
              </span>
              <ArrowRight16Regular aria-hidden />
            </Link>
          </div>
        </div>
        <div className="hero__window rise" style={{ animationDelay: "160ms" }}>
          <div className="container hero__window-inner">
            <LiveDemo />
          </div>
        </div>
      </section>

      {!compareMissing && (
        <section className="section" aria-labelledby="compare-title">
          <div className="container">
            <div className="claim">
              <h2 id="compare-title">
                {t(
                  "Same Zen, drawn by Windows.",
                  "Le même Zen, dessiné par Windows.",
                )}{" "}
                <span>
                  {t(
                    "Not a new color scheme: WinUI's own rules for materials, controls, corners and motion.",
                    "Pas une simple palette : les règles de WinUI pour les matériaux, les contrôles, les coins et le mouvement.",
                  )}
                </span>
              </h2>
              <p className="claim__aside">
                {t(
                  "Drag the handle to compare the same window with and without Zen Fluent.",
                  "Glissez la poignée pour comparer la même fenêtre avec et sans Zen Fluent.",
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

      {chapters.map((chapter) => (
        <FilmChapter key={chapter.id} chapter={chapter} />
      ))}

      <section className="section" aria-labelledby="mods-title">
        <div className="container">
          <div className="claim">
            <h2 id="mods-title">
              {t("Two mods, your pick.", "Deux mods, à vous de choisir.")}{" "}
              <span>
                {t(
                  "The look on its own, or the look and its extras.",
                  "Le style seul, ou le style et ses extras.",
                )}
              </span>
            </h2>
          </div>
          <div className="versus">
            {mods.map((entry) => {
              const item = localize(entry, lang);
              return (
                <div key={entry.mod} className="versus__mod">
                  <h3>{item.name}</h3>
                  <p>{item.text}</p>
                  <dl>
                    {item.facts.map(([name, value]) => (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link className="link-arrow" to={item.link}>
                    {item.linkLabel} <ChevronRight16Regular aria-hidden />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="latest-title">
        <div className="container">
          <div className="claim">
            <h2 id="latest-title">
              {t("What is new.", "Quoi de neuf.")}{" "}
              <span>
                {t(
                  "Both mods share one version number.",
                  "Les deux mods partagent un même numéro de version.",
                )}
              </span>
            </h2>
            <Link className="link-arrow" to="/changelog">
              {t("Every version", "Toutes les versions")}{" "}
              <ChevronRight16Regular aria-hidden />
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
    </div>
  );
}
