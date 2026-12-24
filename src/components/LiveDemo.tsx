import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  ArrowRight16Regular,
  CursorClick20Regular,
  Dismiss16Regular,
  Eye16Regular,
  EyeOff16Regular,
  Play16Filled,
  WeatherMoon16Regular,
  WeatherSunny16Regular,
} from "@fluentui/react-icons";
import { hotspots, type HotspotId } from "../data/hotspots";
import {
  accents,
  essentials,
  marks,
  materials,
  presets,
  startTabs,
  styles,
  type DemoTab,
  type Look,
} from "../data/liveDemo";
import { docUrl } from "../data/site";
import { localize, useLang } from "../i18n";
import { scrollBehavior } from "../motion";
import { useTheme, type Theme } from "../theme";
import { useTilt } from "../useTilt";
import { Favicon, Glyph, LiveDemoPage } from "./LiveDemoPage";
import { ModBadge } from "./ModBadge";
import "../live-demo.css";

/** The window's own pixels: 1280 × 800, or narrower at 80% on small screens. */
function layoutFor(width: number) {
  const w = Math.min(1280, Math.round(width / 0.8));
  return { w, h: Math.round(Math.min(800, w * 1.32)), scale: width / w };
}

const SIDEBAR = 254;

/** Where a dot opens its card: percentages of the window. */
interface Anchor {
  x: number;
  y: number;
}

const after = <T,>(list: T[], item: T) =>
  list[(list.indexOf(item) + 1) % list.length];

/**
 * Zen Fluent to try in the page: a drawing of the browser with the mod's own
 * colors and sizes, where the tabs, the URL bar and the settings work. Dots
 * open a card on a feature, with a button that plays it. The window leans a
 * little towards the pointer (useTilt).
 */
export function LiveDemo() {
  const { theme } = useTheme();
  const { lang, t } = useLang();

  const [scheme, setScheme] = useState<Theme>(theme);
  const [look, setLook] = useState<Look>(presets[0].look);
  const [accent, setAccent] = useState(accents[0].color);
  const [tabs, setTabs] = useState<DemoTab[]>(startTabs);
  const [selected, setSelected] = useState(startTabs[0].id);
  /** The other half of a split view, and whether it is the active one. */
  const [split, setSplit] = useState<string | null>(null);
  const [opened, setOpened] = useState<string[]>(["github", "youtube"]);
  const [compact, setCompact] = useState(false);
  const [peek, setPeek] = useState(false);
  const [library, setLibrary] = useState(false);
  const [bar, setBar] = useState<"closed" | "open" | "new">("closed");
  const [query, setQuery] = useState("");
  const [spins, setSpins] = useState(0);
  const [dots, setDots] = useState(true);
  const [touched, setTouched] = useState(false);
  const [active, setActive] = useState<HotspotId | null>(null);
  const [anchor, setAnchor] = useState<Anchor>({ x: 0, y: 0 });
  const [layout, setLayout] = useState(() => layoutFor(1200));

  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const popupId = useId();
  const nextId = useRef(1);

  useEffect(() => setScheme(theme), [theme]);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const measure = () => setLayout(layoutFor(el.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Still while something is open: nothing moves under the reader's eyes.
  const busy = active !== null || bar !== "closed" || library;
  useTilt(rootRef, screenRef, !busy);

  const all = [...essentials, ...tabs];
  const find = (id: string | null) => all.find((tab) => tab.id === id);
  const current = find(selected) ?? tabs[0] ?? essentials[0];
  const other = split ? find(split) : undefined;
  const titleOf = (tab: DemoTab) => t(tab.title, tab.fr ?? tab.title);
  const sidebarHidden = compact && !peek;

  const select = (id: string) => {
    setTouched(true);
    if (id === split) setSplit(selected);
    setSelected(id);
    setTabs((list) =>
      list.map((tab) => (tab.id === id ? { ...tab, asleep: false } : tab)),
    );
    if (essentials.some((tab) => tab.id === id) && !opened.includes(id))
      setOpened([...opened, id]);
  };

  const closeTab = (id: string) => {
    const at = tabs.findIndex((tab) => tab.id === id);
    const rest = tabs.filter((tab) => tab.id !== id);
    setTabs(rest);
    if (selected === id)
      select(
        split ?? (rest[Math.min(at, rest.length - 1)] ?? essentials[0]).id,
      );
    if (selected === id || split === id) setSplit(null);
    // The button is gone: keep the keyboard in the list.
    screenRef.current
      ?.querySelector<HTMLElement>(".ld-newtab")
      ?.focus({ preventScroll: true });
  };

  const openBar = (mode: "open" | "new") => {
    setTouched(true);
    setActive(null);
    setLibrary(false);
    setQuery("");
    setBar(mode);
  };

  const closeBar = () => {
    setBar("closed");
    screenRef.current
      ?.querySelector<HTMLElement>(".ld-url")
      ?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (bar !== "closed") fieldRef.current?.focus({ preventScroll: true });
  }, [bar]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    const tab: DemoTab = {
      id: `new-${nextId.current++}`,
      title: text,
      url: text,
      kind: "search",
    };
    if (bar === "new" || !tabs.some((x) => x.id === selected))
      setTabs([...tabs, tab]);
    else setTabs(tabs.map((x) => (x.id === selected ? tab : x)));
    setSelected(tab.id);
    closeBar();
  };

  const matches = all.filter(
    (tab) =>
      tab.id !== selected &&
      (!query.trim() ||
        `${titleOf(tab)} ${tab.url}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())),
  );

  const toggleSplit = () => {
    setTouched(true);
    if (split) return setSplit(null);
    const pair = tabs.find((tab) => tab.id !== selected) ?? essentials[1];
    setSplit(pair.id === selected ? essentials[2].id : pair.id);
  };

  const toggleCompact = () => {
    setTouched(true);
    setPeek(false);
    setLibrary(false);
    setCompact(!compact);
  };

  const patch = (change: Partial<Look>) => {
    setTouched(true);
    setLook((was) => ({ ...was, ...change }));
  };

  /* ---------- Cards ---------- */

  const index = hotspots.findIndex((spot) => spot.id === active);
  const card = index >= 0 ? localize(hotspots[index], lang) : null;

  const showCard = (id: HotspotId) => {
    setTouched(true);
    setBar("closed");
    setLibrary(false);
    // Its dot can be on the hidden sidebar.
    if (compact) {
      setCompact(false);
      setPeek(false);
    }
    setActive(id);
  };

  // The card opens next to its dot, wherever the layout put it.
  useLayoutEffect(() => {
    const dot = screenRef.current?.querySelector<HTMLElement>(
      `[data-spot="${active}"]`,
    );
    const box = screenRef.current?.getBoundingClientRect();
    if (!dot || !box) return;
    const r = dot.getBoundingClientRect();
    // A sidebar dot's card opens over the page: the feature stays in sight.
    setAnchor({
      x: Math.max(
        ((r.left + r.width / 2 - box.left) / box.width) * 100,
        (SIDEBAR / layout.w) * 100,
      ),
      y: ((r.top + r.height / 2 - box.top) / box.height) * 100,
    });
  }, [active, layout]);

  useEffect(() => {
    if (!active) return;
    const popup = popupRef.current;
    if (!popup?.contains(document.activeElement))
      popup?.focus({ preventScroll: true });
    popup?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
  }, [active]);

  const closeCard = () => {
    setActive(null);
    screenRef.current
      ?.querySelector<HTMLElement>(`[data-spot="${active}"]`)
      ?.focus({ preventScroll: true });
  };

  // Escape closes what is open; so does a click outside the demo.
  useEffect(() => {
    if (!busy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (active) closeCard();
      else if (bar !== "closed") closeBar();
      else setLibrary(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      setActive(null);
      setBar("closed");
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  });

  const play: Record<HotspotId, () => void> = {
    compact: () => {
      setActive(null);
      toggleCompact();
    },
    toolbar: () => setSpins(spins + 1),
    urlbar: () => openBar("open"),
    essentials: () => {
      if (!essentials.some((tab) => tab.id === selected)) select("youtube");
      else patch({ style: "winui", mark: after(marks, look.mark) });
    },
    tabs: () => {
      const at = tabs.findIndex((tab) => tab.id === selected);
      if (tabs.length) select(tabs[(at + 1) % tabs.length].id);
    },
    page: toggleSplit,
    material: () =>
      patch({
        material: after(
          materials.map((m) => m.id),
          look.material,
        ),
      }),
    settings: () => {
      setActive(null);
      setLibrary(true);
    },
  };

  const dot = (id: HotspotId, left: number, top: number) => {
    const i = hotspots.findIndex((spot) => spot.id === id);
    const spot = localize(hotspots[i], lang);
    if (!dots) return null;
    return (
      <button
        type="button"
        data-spot={id}
        className={`hotspot${active === id ? " is-active" : ""}`}
        style={{ left, top, animationDelay: `${0.6 + i * 0.08}s` }}
        aria-label={t(
          `${spot.title} (${i + 1} of ${hotspots.length})`,
          `${spot.title} (${i + 1} sur ${hotspots.length})`,
        )}
        aria-expanded={active === id}
        aria-controls={active === id ? popupId : undefined}
        onClick={() => (active === id ? closeCard() : showCard(id))}>
        <span className="hotspot__ring" aria-hidden />
        <span className="hotspot__ring hotspot__ring--late" aria-hidden />
        <span className="hotspot__core" aria-hidden />
      </button>
    );
  };

  /* ---------- Settings, in the window and under it ---------- */

  const choice = <T extends string>(
    label: string,
    options: { id: T; label: string }[],
    value: T,
    onPick: (id: T) => void,
    className: string,
  ) => (
    <div className={className} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`${className}__item`}
          aria-pressed={value === option.id}
          onClick={() => onPick(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );

  const swatches = (
    <div
      className="ld-swatches"
      role="group"
      aria-label={t("Accent color", "Couleur d'accent")}>
      {accents.map((x) => (
        <button
          key={x.color}
          type="button"
          style={{ "--swatch": x.color } as CSSProperties}
          aria-label={t(x.label, x.fr)}
          title={t(x.label, x.fr)}
          aria-pressed={accent === x.color}
          onClick={() => {
            setTouched(true);
            setAccent(x.color);
          }}
        />
      ))}
    </div>
  );

  const styleLabel = t("Style", "Style");
  const materialLabel = t("Material", "Matériau");

  const iconButton = (
    name: string,
    label: string,
    onClick: () => void,
    extra: { pressed?: boolean; disabled?: boolean } = {},
    glyph?: ReactNode,
  ) => (
    <button
      type="button"
      className="ld-icon"
      aria-label={label}
      title={label}
      aria-pressed={extra.pressed}
      disabled={extra.disabled}
      onClick={onClick}>
      {glyph ?? <Glyph name={name} />}
    </button>
  );

  const pane = (tab: DemoTab, isActive: boolean) => (
    <div
      key={tab.id}
      className={`ld-page${other && isActive ? " is-active" : ""}`}
      onPointerDown={isActive ? undefined : () => select(tab.id)}>
      <LiveDemoPage
        key={isActive ? spins : 0}
        tab={tab}
        onOpen={(id) => (find(id) ? select(id) : openBar("new"))}
      />
    </div>
  );

  // The tab's place in the list decides its side, so a click never swaps them.
  const panes = other
    ? all.filter((tab) => tab.id === current.id || tab.id === other.id)
    : [current];

  return (
    <div
      className="live-demo browser"
      ref={rootRef}
      role="group"
      aria-label={t(
        "Zen Fluent to try: a drawing of the browser that works",
        "Zen Fluent à essayer : un dessin du navigateur qui fonctionne",
      )}>
      <div className="browser__frame">
        <div
          ref={screenRef}
          className="ld-screen"
          style={{ height: layout.h * layout.scale }}>
          <div
            className="ld-window"
            data-scheme={scheme}
            data-style={look.style}
            data-material={look.material}
            data-mark={look.mark}
            data-dense={look.dense || undefined}
            data-running={look.running || undefined}
            data-compact={compact || undefined}
            data-peek={peek || undefined}
            data-narrow={layout.w < 760 || undefined}
            style={
              {
                width: layout.w,
                height: layout.h,
                scale: String(layout.scale),
                "--accent-base": accent,
              } as CSSProperties
            }>
            <span className="ld-coat" aria-hidden />

            {compact && (
              <button
                type="button"
                className="ld-edge"
                aria-label={t("Show the sidebar", "Afficher la barre latérale")}
                onPointerEnter={() => setPeek(true)}
                onClick={() => {
                  flushSync(() => setPeek(true));
                  // The edge is gone: the keyboard goes on in the sidebar.
                  screenRef.current
                    ?.querySelector<HTMLElement>(".ld-sidebar button")
                    ?.focus({ preventScroll: true });
                }}
              />
            )}

            <div
              className="ld-sidebar"
              {...(sidebarHidden && { inert: "" })}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && !library) setPeek(false);
              }}>
              <div className="ld-toolbar">
                <span className="ld-icon" aria-hidden>
                  <Glyph name="menu" />
                </span>
                {iconButton(
                  "sidebar",
                  compact
                    ? t("Leave compact mode", "Quitter le mode compact")
                    : t("Compact mode", "Mode compact"),
                  toggleCompact,
                  { pressed: compact },
                )}
                <span className="ld-spacer" />
                {iconButton("back", t("Back", "Précédent"), () => {}, {
                  disabled: true,
                })}
                {iconButton("forward", t("Forward", "Suivant"), () => {}, {
                  disabled: true,
                })}
                {iconButton(
                  "reload",
                  t("Reload", "Actualiser"),
                  () => setSpins(spins + 1),
                  {},
                  <Glyph
                    key={spins}
                    name="reload"
                    className={spins ? "is-turning" : ""}
                  />,
                )}
              </div>

              <button
                type="button"
                className="ld-url"
                aria-label={t(
                  `URL bar: ${current.url}`,
                  `Barre d'adresse : ${current.url}`,
                )}
                onClick={() => openBar("open")}>
                <Favicon tab={current} />
                <span className="ld-ellipsis">{current.url}</span>
              </button>

              <div
                className="ld-essentials"
                role="group"
                aria-label="Essentials">
                {essentials.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className="ld-essential"
                    style={
                      {
                        "--brand": tab.color ?? "var(--text-2)",
                      } as CSSProperties
                    }
                    aria-label={tab.title}
                    title={tab.title}
                    aria-pressed={selected === tab.id}
                    data-open={opened.includes(tab.id) || undefined}
                    onClick={() => select(tab.id)}>
                    <Favicon tab={tab} />
                  </button>
                ))}
              </div>

              <div className="ld-space" aria-hidden>
                <i /> {t("Personal", "Personnel")}
              </div>
              <button
                type="button"
                className="ld-row ld-newtab"
                onClick={() => openBar("new")}>
                <Glyph name="new-tab" /> {t("New Tab", "Nouvel onglet")}
              </button>
              <div
                className="ld-tabs"
                role="group"
                aria-label={t("Tabs", "Onglets")}>
                {tabs.map((tab) => (
                  <div
                    key={tab.id}
                    className="ld-row ld-tab"
                    data-selected={selected === tab.id || undefined}
                    data-split={split === tab.id || undefined}
                    data-asleep={tab.asleep || undefined}>
                    <button
                      type="button"
                      className="ld-tab__main"
                      aria-pressed={selected === tab.id}
                      title={titleOf(tab)}
                      onClick={() => select(tab.id)}>
                      <Favicon tab={tab} />
                      <span className="ld-ellipsis">{titleOf(tab)}</span>
                    </button>
                    <button
                      type="button"
                      className="ld-tab__close"
                      aria-label={t(
                        `Close ${titleOf(tab)}`,
                        `Fermer ${titleOf(tab)}`,
                      )}
                      onClick={() => closeTab(tab.id)}>
                      <Glyph name="close" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="ld-foot">
                {iconButton(
                  "library",
                  t("Library", "Bibliothèque"),
                  () => {
                    setTouched(true);
                    setActive(null);
                    setBar("closed");
                    setLibrary(!library);
                  },
                  { pressed: library },
                )}
                <span className="ld-spacer" />
                {iconButton(
                  "split",
                  split
                    ? t("Leave the split view", "Quitter la vue partagée")
                    : t("Split view", "Vue partagée"),
                  toggleSplit,
                  { pressed: Boolean(split) },
                )}
              </div>

              {dot("compact", 82, 21)}
              {dot("toolbar", 122, 21)}
              {dot("urlbar", 230, 61)}
              {dot("essentials", 87, look.dense ? 126 : 135)}
              {dot("tabs", 243, look.dense ? 282 : 309)}
              {dot("material", 127, layout.h - 64)}
              {dot("settings", 50, layout.h - 21)}
            </div>

            <div
              className="ld-content"
              data-split={Boolean(other) || undefined}>
              {panes.map((tab) => pane(tab, tab.id === current.id))}
              {!compact && dot("page", (layout.w - SIDEBAR) / 2, 10)}
            </div>

            {library && (
              <div
                className="ld-library"
                role="dialog"
                aria-label={t("Quick Settings", "Paramètres rapides")}>
                <div className="ld-library__head">
                  <strong>{t("Quick Settings", "Paramètres rapides")}</strong>
                  {iconButton("close", t("Close", "Fermer"), () =>
                    setLibrary(false),
                  )}
                </div>
                <span className="ld-label">{t("Presets", "Préréglages")}</span>
                <div className="ld-presets">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={
                        JSON.stringify(preset.look) === JSON.stringify(look)
                      }
                      onClick={() => patch(preset.look)}>
                      {(lang === "fr" && preset.fr) || preset.label}
                    </button>
                  ))}
                </div>
                <span className="ld-label">{styleLabel}</span>
                {choice(
                  styleLabel,
                  styles,
                  look.style,
                  (style) => patch({ style }),
                  "ld-choice",
                )}
                <span className="ld-label">{materialLabel}</span>
                {choice(
                  materialLabel,
                  materials,
                  look.material,
                  (material) => patch({ material }),
                  "ld-choice",
                )}
                <span className="ld-label">{t("Accent", "Accent")}</span>
                {swatches}
              </div>
            )}

            {bar !== "closed" && (
              <>
                <div className="ld-smoke" aria-hidden onClick={closeBar} />
                <form
                  className="ld-flyout"
                  role="search"
                  onSubmit={search}
                  autoComplete="off">
                  <div className="ld-flyout__field">
                    <Glyph name="find" />
                    <input
                      ref={fieldRef}
                      value={query}
                      enterKeyHint="search"
                      aria-label={t(
                        "Search or enter an address (demo)",
                        "Rechercher ou saisir une adresse (démo)",
                      )}
                      placeholder={t(
                        "Search or enter address",
                        "Rechercher ou saisir une adresse",
                      )}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  {query.trim() && (
                    <button className="ld-result is-first">
                      <Glyph name="find" />
                      <b className="ld-ellipsis">{query}</b>
                      <small>{t("Search", "Rechercher")}</small>
                    </button>
                  )}
                  {matches.slice(0, query.trim() ? 3 : 4).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className="ld-result"
                      onClick={() => {
                        select(tab.id);
                        closeBar();
                      }}>
                      <Favicon tab={tab} />
                      <span className="ld-ellipsis">{titleOf(tab)}</span>
                      <small>{t("Switch to tab", "Aller à l'onglet")}</small>
                    </button>
                  ))}
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {card && (
        <div
          ref={popupRef}
          tabIndex={-1}
          id={popupId}
          role="dialog"
          aria-label={card.title}
          className={`hotspot-popup hotspot-popup--${anchor.x > 55 ? "left" : "right"} hotspot-popup--${anchor.y > 55 ? "up" : "down"}`}
          style={
            {
              "--x": `${anchor.x}%`,
              "--y": `${(anchor.y / 100) * layout.h * layout.scale}px`,
            } as CSSProperties
          }>
          <div className="hotspot-popup__head">
            <ModBadge mod={card.mod} />
            <span className="hotspot-popup__count">
              {index + 1}/{hotspots.length}
            </span>
            <button
              type="button"
              className="icon-button icon-button--small"
              aria-label={t("Close", "Fermer")}
              onClick={closeCard}>
              <Dismiss16Regular />
            </button>
          </div>
          <div aria-live="polite">
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </div>
          <button
            type="button"
            className="button button--accent button--small ld-try"
            onClick={play[card.id]}>
            <Play16Filled aria-hidden />{" "}
            {card.id === "page" && split
              ? t("Back to one page", "Revenir à une page")
              : card.action}
          </button>
          <div className="hotspot-popup__foot">
            <a
              href={docUrl(card.doc, lang)}
              target="_blank"
              rel="noreferrer"
              className="link-arrow">
              {t("Settings", "Les réglages")} <ArrowRight16Regular />
            </a>
            <div className="hotspot-popup__steps">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  className="button button--subtle button--small"
                  onClick={() =>
                    showCard(
                      hotspots[
                        (index + step + hotspots.length) % hotspots.length
                      ].id,
                    )
                  }>
                  {step < 0 ? t("Previous", "Précédent") : t("Next", "Suivant")}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="ld-controls">
        {choice(
          styleLabel,
          styles,
          look.style,
          (style) => patch({ style }),
          "segmented",
        )}
        {choice(
          materialLabel,
          materials,
          look.material,
          (material) => patch({ material }),
          "segmented",
        )}
        {swatches}
        <div className="ld-controls__end">
          <button
            type="button"
            className="button button--subtle button--small"
            onClick={() => {
              setTouched(true);
              setScheme(scheme === "dark" ? "light" : "dark");
            }}>
            {scheme === "dark" ? (
              <WeatherSunny16Regular aria-hidden />
            ) : (
              <WeatherMoon16Regular aria-hidden />
            )}{" "}
            {scheme === "dark" ? t("Light", "Clair") : t("Dark", "Sombre")}
          </button>
          <button
            type="button"
            className="button button--subtle button--small"
            onClick={() => {
              setActive(null);
              setDots(!dots);
            }}>
            {dots ? (
              <EyeOff16Regular aria-hidden />
            ) : (
              <Eye16Regular aria-hidden />
            )}{" "}
            {dots
              ? t("Hide the dots", "Masquer les points")
              : t("Show the dots", "Afficher les points")}
          </button>
        </div>
      </div>
      <p className={`browser__hint${touched ? " is-quiet" : ""}`}>
        <CursorClick20Regular aria-hidden />{" "}
        {t(
          "Try it: the tabs, the URL bar and the Library work, and each dot explains a feature. A drawing of Zen Fluent, not a real browser.",
          "Essayez : les onglets, la barre d'adresse et la Bibliothèque fonctionnent, et chaque point explique une fonction. C'est un dessin de Zen Fluent, pas un vrai navigateur.",
        )}
      </p>
    </div>
  );
}
