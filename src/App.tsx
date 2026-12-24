import { useEffect, useRef } from "react";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Mods } from "./pages/Mods";
import { Changelog } from "./pages/Changelog";
import { DocsLayout } from "./pages/docs/DocsLayout";
import { Overview } from "./pages/docs/Overview";
import { Install } from "./pages/docs/Install";
import { AllFeatures } from "./pages/docs/AllFeatures";
import { FeatureGroup } from "./pages/docs/FeatureGroup";
import { featureGroups } from "./data/features";
import { NotFound } from "./pages/NotFound";
import { localize, useLang, type Lang } from "./i18n";
import { scrollBehavior } from "./motion";

const titles: Record<string, [string, string]> = {
  "/": [
    "Zen Fluent: Mica, Acrylic and WinUI 3 for Zen Browser",
    "Zen Fluent : Mica, Acrylic et WinUI 3 pour Zen Browser",
  ],
  "/mods": [
    "Features & compatible mods · Zen Fluent",
    "Fonctions et mods compatibles · Zen Fluent",
  ],
  "/docs": ["Documentation · Zen Fluent", "Documentation · Zen Fluent"],
  "/docs/install": [
    "Install · Zen Fluent docs",
    "Installation · Documentation de Zen Fluent",
  ],
  "/docs/features": [
    "All features · Zen Fluent docs",
    "Toutes les fonctions · Documentation de Zen Fluent",
  ],
  "/changelog": ["Changelog · Zen Fluent", "Nouveautés · Zen Fluent"],
};

function titleFor(pathname: string, lang: Lang) {
  const path = pathname.replace(/\/$/, "") || "/";
  const pick = ([en, fr]: [string, string]) => (lang === "fr" ? fr : en);
  if (titles[path]) return pick(titles[path]);
  const group = featureGroups.find((g) => path === `/docs/features/${g.id}`);
  return group
    ? pick([
        `${group.title} · Zen Fluent docs`,
        `${localize(group, lang).title} · Documentation de Zen Fluent`,
      ])
    : pick(["Page not found · Zen Fluent", "Page introuvable · Zen Fluent"]);
}

/** Keyboard and screen reader users go on from there. */
function focusOn(el: Element | null) {
  if (!(el instanceof HTMLElement)) return;
  if (!el.matches("a, button, input, [tabindex]")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const { lang } = useLang();
  const lastPath = useRef(pathname);
  useEffect(() => {
    document.title = titleFor(pathname, lang);
  }, [pathname, lang]);
  useEffect(() => {
    const moved = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (!hash) {
      // Another page: its top, and its title gets the focus. A filter or a
      // tab of the same page (replace) moves nothing.
      if (moved) {
        if (navigation !== "POP")
          window.scrollTo({ top: 0, behavior: "instant" });
        focusOn(document.querySelector("main h1"));
      }
      return;
    }
    // Links like /mods#compatible or /#install. The key changes with each
    // click, so that a second one on the same link works too.
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      focusOn(target);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key, navigation]);
  return null;
}

export function App() {
  const { t } = useLang();
  return (
    <>
      <a className="skip-link" href="#main">
        {t("Skip to content", "Aller au contenu")}
      </a>
      <div className="backdrop" aria-hidden />
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mods" element={<Mods />} />
          <Route path="/docs" element={<DocsLayout />}>
            <Route index element={<Overview />} />
            <Route path="install" element={<Install />} />
            <Route path="features" element={<AllFeatures />} />
            <Route path="features/:group" element={<FeatureGroup />} />
          </Route>
          <Route path="/changelog" element={<Changelog />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
