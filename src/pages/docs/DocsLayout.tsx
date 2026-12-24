import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ChevronDown16Regular,
  Dismiss16Regular,
  Navigation20Regular,
  Open16Regular,
  Search20Regular,
} from "@fluentui/react-icons";
import { ModBadge } from "../../components/ModBadge";
import {
  allFeatures,
  featureGroups,
  featureId,
  groupOf,
  matchesFeature,
  matchesText,
  totalWithEnhanced,
} from "../../data/features";
import { docUrl, REPO_URL } from "../../data/site";
import { localize, useLang } from "../../i18n";
import { docPages, installSections } from "./nav";

/** The docs: a NavigationView pane on the left, the page beside it. */
export function DocsLayout() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(true);
  const [query, setQuery] = useState("");
  const paneRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    setOpen(false);
    setQuery("");
  }, [location.key]);

  // Ctrl+K (or Cmd+K) jumps to the search field, as in most docs.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The pane as a sheet (narrow screens): Escape or a tap outside closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || searchRef.current?.value) return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !paneRef.current?.contains(target) &&
        !toggleRef.current?.contains(target)
      )
        setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const q = query.trim();
  const results = q
    ? [
        ...installSections
          .filter((s) => matchesText(`${s.title} ${s.fr.title} ${s.words}`, q))
          .map((s) => ({
            key: `${s.tab}-${s.id}`,
            to: `/docs/install?tabs=${s.tab}#${s.id}`,
            name: localize(s, lang).title,
            mod: undefined,
            group: t("Install", "Installation"),
          })),
        ...allFeatures
          .filter((f) => matchesFeature(f, q))
          .map((f) => ({
            key: f.name,
            to: `/docs/features/${groupOf(f).id}#${featureId(f.name)}`,
            name: localize(f, lang).name,
            mod: f.mod,
            group: localize(groupOf(f), lang).title,
          })),
      ]
    : [];
  const current = localize(
    docPages.find((p) => p.to === location.pathname) ?? docPages[0],
    lang,
  );

  return (
    <div className="container docs-shell">
      <button
        ref={toggleRef}
        type="button"
        className="button docs-menu-toggle"
        aria-expanded={open}
        aria-controls="docs-pane"
        onClick={() => setOpen((v) => !v)}>
        {open ? <Dismiss16Regular /> : <Navigation20Regular />}
        <span>{open ? t("Close", "Fermer") : current.title}</span>
      </button>

      <aside
        ref={paneRef}
        id="docs-pane"
        className={`docs-pane${open ? " is-open" : ""}`}
        aria-label="Documentation">
        <label className="search-box docs-search">
          <Search20Regular aria-hidden />
          <span className="visually-hidden">
            {t("Search the docs", "Rechercher dans la documentation")}
          </span>
          <input
            ref={searchRef}
            type="search"
            placeholder={t("Search the docs", "Rechercher")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
              if (e.key === "Enter" && results[0]) navigate(results[0].to);
            }}
          />
          <kbd aria-hidden>Ctrl K</kbd>
        </label>

        {q ? (
          <div className="docs-results" aria-live="polite">
            <p className="docs-pane__heading">
              {results.length}{" "}
              {results.length === 1
                ? t("result", "résultat")
                : t("results", "résultats")}
            </p>
            {results.length === 0 ? (
              <p className="docs-results__empty">
                {t(
                  `Nothing matches “${query}”.`,
                  `Rien ne correspond à « ${query} ».`,
                )}
              </p>
            ) : (
              <ul>
                {results.map((result) => (
                  <li key={result.key}>
                    <Link to={result.to}>
                      <span className="docs-results__name">
                        {result.name}{" "}
                        {result.mod && <ModBadge mod={result.mod} />}
                      </span>
                      <small>{result.group}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <nav className="docs-nav">
            {docPages.slice(0, 2).map((page) => (
              <NavLink
                key={page.to}
                to={page.to}
                end
                className="docs-nav__item">
                <page.icon aria-hidden />
                <span className="docs-nav__label">
                  {localize(page, lang).title}
                </span>
              </NavLink>
            ))}

            <button
              type="button"
              className="docs-nav__group"
              aria-expanded={featuresOpen}
              onClick={() => setFeaturesOpen((v) => !v)}>
              {t("Features", "Fonctions")}
              <ChevronDown16Regular aria-hidden />
            </button>
            {featuresOpen && (
              <div className="docs-nav__children">
                {docPages.slice(2).map((page) => (
                  <NavLink
                    key={page.to}
                    to={page.to}
                    end
                    className="docs-nav__item">
                    <page.icon aria-hidden />
                    <span className="docs-nav__label">
                      {localize(page, lang).title}
                    </span>
                    <span className="docs-nav__count">
                      {page.to === "/docs/features"
                        ? totalWithEnhanced
                        : featureGroups.find((g) => page.to.endsWith(g.id))
                            ?.features.length}
                    </span>
                  </NavLink>
                ))}
              </div>
            )}

            <p className="docs-pane__heading">{t("Reference", "Référence")}</p>
            <a
              className="docs-nav__item"
              href={docUrl("settings/README.md", lang)}>
              {t("Every setting", "Tous les réglages")}{" "}
              <Open16Regular className="docs-nav__external" aria-hidden />
            </a>
            <Link className="docs-nav__item" to="/mods#compatible">
              {t("Compatible mods", "Mods compatibles")}
            </Link>
            <Link className="docs-nav__item" to="/changelog">
              {t("Changelog", "Nouveautés")}
            </Link>
            <a className="docs-nav__item" href={REPO_URL}>
              {t("Source code", "Code source")}{" "}
              <Open16Regular className="docs-nav__external" aria-hidden />
            </a>
          </nav>
        )}
      </aside>

      <div className="docs-content">
        <Outlet />
      </div>
    </div>
  );
}
