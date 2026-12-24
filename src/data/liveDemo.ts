/* The live demo's window: what it can look like and what is open in it. */

export type Style = "winui" | "edge";
export type Material = "mica" | "mica-alt" | "acrylic";
/** Four of the ten values of zen-fluent.essentials.selected-style. */
export type Mark = "glow" | "indicator" | "arc" | "side";

export interface Look {
  style: Style;
  material: Material;
  mark: Mark;
  /** The Compact density: shorter rows. */
  dense: boolean;
  /** Essentials in the middle, with the taskbar's dot under open ones. */
  running: boolean;
}

export const materials: { id: Material; label: string }[] = [
  { id: "mica", label: "Mica" },
  { id: "mica-alt", label: "Mica Alt" },
  { id: "acrylic", label: "Acrylic" },
];

export const styles: { id: Style; label: string }[] = [
  { id: "winui", label: "Windows 11" },
  { id: "edge", label: "Microsoft Edge" },
];

export const marks: Mark[] = ["glow", "indicator", "arc", "side"];

export const accents = [
  { color: "#0078d4", label: "Blue", fr: "Bleu" },
  { color: "#8764b8", label: "Violet", fr: "Violet" },
  { color: "#00b294", label: "Mint", fr: "Menthe" },
  { color: "#ca5010", label: "Orange", fr: "Orange" },
  { color: "#e3008c", label: "Pink", fr: "Rose" },
];

/** The same values as enhanced/quick-settings.json in the mod. */
export const presets: { id: string; label: string; fr?: string; look: Look }[] =
  [
    {
      id: "windows-11",
      label: "Windows 11",
      look: {
        style: "winui",
        material: "mica",
        mark: "glow",
        dense: false,
        running: false,
      },
    },
    {
      id: "edge",
      label: "Microsoft Edge",
      look: {
        style: "edge",
        material: "mica-alt",
        mark: "glow",
        dense: false,
        running: false,
      },
    },
    {
      id: "taskbar",
      label: "Taskbar",
      fr: "Barre des tâches",
      look: {
        style: "winui",
        material: "mica",
        mark: "indicator",
        dense: false,
        running: true,
      },
    },
    {
      id: "arc",
      label: "Arc",
      look: {
        style: "winui",
        material: "acrylic",
        mark: "arc",
        dense: false,
        running: false,
      },
    },
    {
      id: "compact",
      label: "Compact",
      look: {
        style: "winui",
        material: "mica",
        mark: "side",
        dense: true,
        running: true,
      },
    },
  ];

export type PageKind = "aurora" | "map" | "article" | "app" | "search";

export interface DemoTab {
  id: string;
  title: string;
  fr?: string;
  url: string;
  kind: PageKind;
  /** A brand icon (brand-<icon>.svg); without one, the Aurora favicon. */
  icon?: string;
  color?: string;
  /** Not loaded yet: dimmed until it is opened. */
  asleep?: boolean;
}

export const essentials: DemoTab[] = [
  ["Discord", "discord.com", "discord", "#5865f2"],
  ["GitHub", "github.com", "github", ""],
  ["YouTube", "youtube.com", "youtube", "#ff0033"],
  ["Reddit", "reddit.com", "reddit", "#ff4500"],
  ["Figma", "figma.com", "figma", "#a259ff"],
  ["Wikipedia", "wikipedia.org", "wikipedia", ""],
].map(([title, url, icon, color]) => ({
  id: icon,
  title,
  url,
  icon,
  color: color || undefined,
  kind: icon === "wikipedia" ? "article" : "app",
}));

export const startTabs: DemoTab[] = [
  {
    id: "aurora",
    title: "Aurora: northern lights tonight",
    fr: "Aurora : aurores boréales ce soir",
    url: "aurora.example",
    kind: "aurora",
  },
  {
    id: "map",
    title: "Aurora: sky map",
    fr: "Aurora : carte du ciel",
    url: "aurora.example/map",
    kind: "map",
  },
  {
    id: "notes",
    title: "Northern lights - Wikipedia",
    fr: "Aurore polaire - Wikipédia",
    url: "wikipedia.org",
    kind: "article",
    icon: "wikipedia",
    asleep: true,
  },
];
