import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import tags from "../data/tags.json";
import {
  ChevronDown16Regular,
  Link16Regular,
  Open16Regular,
} from "@fluentui/react-icons";
import { releases } from "../data/changelog";
import { kindLabel, kindTitle, useLang } from "../i18n";
import { REPO_URL } from "../data/site";

/** Folded, the links of a release leave the tab order (React 18 has no
 * `inert` prop yet). */
const folded = { inert: "" } as object;

const kindClass = (kind: string) => `kind kind--${kind.toLowerCase()}`;

export function Changelog() {
  const { lang, t, date: formatDate } = useLang();
  const [current, setCurrent] = useState<string | undefined>(
    releases[0]?.version,
  );

  // Highlight the release being read in the side list.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0])
          setCurrent(
            visible[0].target.getAttribute("data-version") ?? undefined,
          );
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    document
      .querySelectorAll("[data-version]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // The two latest releases open; older ones fold to a preview.
  const [expanded, setExpanded] = useState(
    () => new Set(releases.slice(0, 2).map((r) => r.version)),
  );
  const expand = (version: string, open = true) =>
    setExpanded((set) => {
      const next = new Set(set);
      if (open) next.add(version);
      else next.delete(version);
      return next;
    });

  // A link to a release (#v0.5.0) opens it.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash.startsWith("#v")) expand(hash.slice(2));
  }, [hash]);

  const showAll = (n: number) =>
    n === 1
      ? t("Show the change", "Voir le changement")
      : t(`Show all ${n} changes`, `Voir les ${n} changements`);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="rise">{t("What's new", "Nouveautés")}</h1>
          <p
            className="page-hero__lead rise"
            style={{ animationDelay: "120ms" }}>
            {t(
              "Every release of Zen Fluent and Zen Fluent Enhanced: both mods share one version. Sine offers each update on its own.",
              "Chaque version de Zen Fluent et de Zen Fluent Enhanced : les deux mods partagent une version. Sine propose chaque mise à jour de lui-même. Le détail des changements est en anglais.",
            )}
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container changelog">
          <aside
            className="changelog__nav"
            aria-label={t("Releases", "Versions")}>
            <ul>
              {releases.map((r) => (
                <li key={r.version}>
                  <Link
                    to={{ hash: `#v${r.version}` }}
                    aria-current={current === r.version ? "true" : undefined}
                    className={current === r.version ? "is-current" : ""}
                    onClick={() => expand(r.version)}>
                    <span>{r.version}</span>
                    <small>{formatDate(r.date)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          <div className="changelog__list">
            {releases.map((release, i) => (
              <article
                key={release.version}
                id={`v${release.version}`}
                data-version={release.version}
                className="release">
                <div className="release__rail" aria-hidden>
                  <span
                    className={`release__dot${i === 0 ? " is-latest" : ""}`}
                  />
                </div>
                <div className="card release__card">
                  <header className="release__head">
                    <h2>Version {release.version}</h2>
                    <Link
                      className="icon-button icon-button--small release__link"
                      to={{ hash: `#v${release.version}` }}
                      aria-label={t(
                        `Link to version ${release.version}`,
                        `Lien vers la version ${release.version}`,
                      )}>
                      <Link16Regular aria-hidden />
                    </Link>
                    {i === 0 && (
                      <span className="badge badge--accent">
                        {t("Latest", "Dernière")}
                      </span>
                    )}
                    <time dateTime={release.date}>
                      {formatDate(release.date)}
                    </time>
                    {(tags as string[]).includes(`v${release.version}`) && (
                      <a
                        className="release__source"
                        href={`${REPO_URL}/tree/v${release.version}`}
                        target="_blank"
                        rel="noreferrer">
                        {t("Source", "Source")} <Open16Regular />
                      </a>
                    )}
                  </header>
                  <div className="release__summary">
                    {release.sections.map((s) => (
                      <span key={s.kind} className={kindClass(s.kind)}>
                        {kindLabel(s.kind, s.count, lang)}
                      </span>
                    ))}
                  </div>
                  <div
                    className={`release__body${expanded.has(release.version) ? "" : " is-folded"}`}
                    id={`body-${release.version}`}
                    {...(expanded.has(release.version) ? {} : folded)}>
                    {release.sections.map((section) => (
                      <section key={section.kind} className="release__section">
                        <h3 className={kindClass(section.kind)}>
                          {kindTitle(section.kind, lang)}
                        </h3>
                        <div
                          className="prose"
                          lang="en"
                          dangerouslySetInnerHTML={{ __html: section.html }}
                        />
                      </section>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="button button--subtle release__toggle"
                    aria-expanded={expanded.has(release.version)}
                    aria-controls={`body-${release.version}`}
                    onClick={() =>
                      expand(release.version, !expanded.has(release.version))
                    }>
                    {expanded.has(release.version)
                      ? t("Show less", "Voir moins")
                      : showAll(
                          release.sections.reduce((n, s) => n + s.count, 0),
                        )}
                    <ChevronDown16Regular />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
