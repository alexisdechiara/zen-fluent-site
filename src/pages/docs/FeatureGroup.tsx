import { Navigate, useParams } from "react-router-dom";
import { ChevronDown16Regular, Open16Regular } from "@fluentui/react-icons";
import { CopyField } from "../../components/CopyField";
import { SingleFilm } from "../../components/FilmPlayer";
import { ModBadge } from "../../components/ModBadge";
import { featureGroups, featureId, type Feature } from "../../data/features";
import { filmById } from "../../data/films";
import { docUrl } from "../../data/site";
import { localize, useLang } from "../../i18n";
import { shot } from "../../shot";
import { groupIcons } from "./nav";
import { Breadcrumb, DocsHeader, DocsPage, DocsPager } from "./parts";

/** One feature, as a WinUI Gallery sample: the card, then its preference. */
function Sample({ feature: item }: { feature: Feature }) {
  const { lang, t } = useLang();
  const feature = localize(item, lang);
  const film = item.film ? filmById(item.film) : undefined;
  const where =
    feature.mod === "enhanced"
      ? t(
          "In Zen Fluent's settings page (Ctrl+Alt+Shift+F), or the gear on Zen Fluent Enhanced's card in Sine.",
          "Dans la page de paramètres de Zen Fluent (Ctrl+Alt+Shift+F), ou l'engrenage de la carte de Zen Fluent Enhanced dans Sine.",
        )
      : t(
          "In Zen Fluent's settings: the gear on its card in Sine, or Enhanced's settings page.",
          "Dans les réglages de Zen Fluent : l'engrenage de sa carte dans Sine, ou la page de paramètres d'Enhanced.",
        );
  return (
    <section id={featureId(item.name)} className="sample">
      <h2 className="sample__title">
        {feature.name}
        {feature.next && (
          <span className="next-badge">
            {t("Next release", "Prochaine version")}
          </span>
        )}
        {feature.note && (
          <span className="note-badge">
            {t(feature.note.en, feature.note.fr)}
          </span>
        )}
      </h2>
      <div className="sample__card">
        <div className="sample__stage">
          {film && <SingleFilm film={film} />}
          {feature.shot && (
            <img
              className="sample__shot"
              {...shot(
                `/shots/${feature.shot}.webp`,
                "(max-width: 900px) 100vw, 800px",
              )}
              alt={t(
                `${feature.name}, in Zen Browser`,
                `${feature.name}, dans Zen Browser`,
              )}
              width={1280}
              height={800}
              loading="lazy"
            />
          )}
          <p>{feature.text}</p>
          <dl className="sample__meta">
            <div>
              <dt>{t("Mod", "Mod")}</dt>
              <dd>
                <ModBadge mod={feature.mod} />
              </dd>
            </div>
            {feature.on !== undefined && (
              <div>
                <dt>{t("Default", "Par défaut")}</dt>
                <dd>
                  <span className={`default${feature.on ? " is-on" : ""}`}>
                    <span className="default__dot" aria-hidden />
                    {feature.on ? t("On", "Activée") : t("Off", "Désactivée")}
                  </span>
                </dd>
              </div>
            )}
            {feature.keys && (
              <div>
                <dt>{t("Shortcut", "Raccourci")}</dt>
                <dd>
                  <kbd>{feature.keys}</kbd>
                </dd>
              </div>
            )}
          </dl>
        </div>
        <details className="sample__source">
          <summary>
            {feature.pref
              ? t("Preference", "Préférence")
              : t("Where to change it", "Où le changer")}
            <ChevronDown16Regular aria-hidden />
          </summary>
          <div className="sample__source-body">
            {feature.pref ? (
              <>
                <p>
                  {t(
                    <>
                      {where} Its preference, for <code>about:config</code>:
                    </>,
                    <>
                      {where} Sa préférence, pour <code>about:config</code> :
                    </>,
                  )}
                </p>
                <CopyField
                  value={feature.pref}
                  label={t("the preference", "la préférence")}
                />
              </>
            ) : (
              <p>{where}</p>
            )}
            <a href={docUrl(feature.doc, lang)}>
              {t("Every detail on GitHub", "Tous les détails sur GitHub")}{" "}
              <Open16Regular aria-hidden />
            </a>
          </div>
        </details>
      </div>
    </section>
  );
}

export function FeatureGroup() {
  const { group: id } = useParams();
  const { lang, t } = useLang();
  const found = featureGroups.find((g) => g.id === id);
  if (!found) return <Navigate to="/docs/features" replace />;
  const group = localize(found, lang);

  const Icon = groupIcons[group.id];
  const core = group.features.filter((f) => f.mod === "core").length;
  const extras = group.features.length - core;
  const doc = group.features[0].doc;

  return (
    <DocsPage
      toc={group.features.map((f) => ({
        id: featureId(f.name),
        label: localize(f, lang).name,
      }))}>
      <Breadcrumb
        items={[
          { label: t("Docs", "Documentation"), to: "/docs" },
          { label: t("Features", "Fonctions"), to: "/docs/features" },
          { label: group.title },
        ]}
      />
      <DocsHeader
        title={group.title}
        icon={<Icon />}
        tools={
          <a className="button" href={docUrl(doc, lang)}>
            Documentation <Open16Regular />
          </a>
        }
      />
      <p className="docs-lead">
        {group.intro} {group.features.length} {t("features", "fonctions")}
        {t(":", " :")}{" "}
        {[
          core && t(`${core} in Zen Fluent`, `${core} dans Zen Fluent`),
          extras && t(`${extras} in Enhanced`, `${extras} dans Enhanced`),
        ]
          .filter(Boolean)
          .join(t(", ", ", "))}
        .
      </p>

      {group.features.map((feature) => (
        <Sample key={feature.name} feature={feature} />
      ))}

      <DocsPager current={`/docs/features/${group.id}`} />
    </DocsPage>
  );
}
