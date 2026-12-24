import type { Mod } from "./features";

/** What the button of a card does in the live demo. */
export type HotspotId =
  | "compact"
  | "toolbar"
  | "urlbar"
  | "essentials"
  | "tabs"
  | "page"
  | "material"
  | "settings";

export interface Hotspot {
  id: HotspotId;
  mod: Mod;
  title: string;
  text: string;
  /** The button that plays the feature in the demo. */
  action: string;
  /** Its page in the mod's docs. */
  doc: string;
  fr: { title: string; text: string; action: string };
}

/** The dots of the live demo, in the order of Previous and Next. */
export const hotspots: Hotspot[] = [
  {
    id: "compact",
    mod: "core",
    title: "Compact mode, done right",
    text: "The sidebar hides and the page takes the whole window. Go to the left edge: it slides back over the page, and a small handle shows where it hides.",
    action: "Hide the sidebar",
    doc: "settings/sidebar.md",
    fr: {
      title: "Le mode compact, bien fait",
      text: "La barre latérale se cache et la page prend toute la fenêtre. Allez sur le bord gauche : elle glisse par-dessus la page, et une petite poignée montre où elle se cache.",
      action: "Cacher la barre latérale",
    },
  },
  {
    id: "toolbar",
    mod: "core",
    title: "Animated Fluent icons",
    text: "Fluent icons with WinUI's motion: Back and Forward nudge while pressed, Reload turns once. One switch brings Zen's icons back.",
    action: "Reload the page",
    doc: "settings/animations.md",
    fr: {
      title: "Des icônes Fluent animées",
      text: "Des icônes Fluent avec les mouvements de WinUI : Précédent et Suivant avancent d'un cran, Actualiser fait un tour. Un interrupteur ramène les icônes de Zen.",
      action: "Actualiser la page",
    },
  },
  {
    id: "urlbar",
    mod: "core",
    title: "A URL bar like Windows'",
    text: "A WinUI text box with its accent line, or Edge's pill. Open, it floats over a dimmed page, with WinUI rows for the results.",
    action: "Open the URL bar",
    doc: "settings/url-bar.md",
    fr: {
      title: "Une barre d'adresse comme sous Windows",
      text: "Une zone de texte WinUI avec sa ligne d'accent, ou la pilule d'Edge. Ouverte, elle flotte sur la page assombrie, avec des résultats en lignes WinUI.",
      action: "Ouvrir la barre d'adresse",
    },
  },
  {
    id: "essentials",
    mod: "core",
    title: "Essentials as WinUI cards",
    text: "Ten ways to mark the selected one, among them a glow, the taskbar's indicator, an Arc border or a side bar.",
    action: "Try the next mark",
    doc: "settings/essentials.md",
    fr: {
      title: "Les Essentials en cartes WinUI",
      text: "Dix façons de marquer celui qui est sélectionné, dont un halo, l'indicateur de la barre des tâches, une bordure façon Arc ou une barre sur le côté.",
      action: "Essayer la marque suivante",
    },
  },
  {
    id: "tabs",
    mod: "core",
    title: "Tabs with an accent pill",
    text: "The selected tab takes WinUI's selection indicator, in your accent color. Unloaded tabs dim until you open them.",
    action: "Select the next tab",
    doc: "settings/tabs.md",
    fr: {
      title: "Des onglets avec une pilule d'accent",
      text: "L'onglet sélectionné prend l'indicateur de sélection de WinUI, à la couleur de votre accent. Les onglets déchargés s'estompent jusqu'à leur ouverture.",
      action: "Passer à l'onglet suivant",
    },
  },
  {
    id: "page",
    mod: "core",
    title: "A framed page, or two",
    text: "The page sits in a card with WinUI corners. In a split view, each page has its own card and the active one takes the accent.",
    action: "Split the view",
    doc: "settings/window-and-menus.md",
    fr: {
      title: "Une page encadrée, ou deux",
      text: "La page est posée dans une carte aux coins WinUI. En vue partagée, chaque page a sa carte et celle qui est active prend l'accent.",
      action: "Partager la vue",
    },
  },
  {
    id: "material",
    mod: "core",
    title: "Mica, Mica Alt or Acrylic",
    text: "The Windows 11 material behind the whole window, tinted like WinUI apps. The desktop shows through Acrylic the most.",
    action: "Next material",
    doc: "settings/appearance.md",
    fr: {
      title: "Mica, Mica Alt ou Acrylic",
      text: "Le matériau de Windows 11 derrière toute la fenêtre, teinté comme les applis WinUI. C'est à travers Acrylic que le bureau se voit le plus.",
      action: "Matériau suivant",
    },
  },
  {
    id: "settings",
    mod: "enhanced",
    title: "Quick Settings in the Library",
    text: "The main settings and one-click presets in Zen's Library: Windows 11, Microsoft Edge, Taskbar, Arc and Compact.",
    action: "Open Quick Settings",
    doc: "enhanced.md",
    fr: {
      title: "Les Paramètres rapides dans la Bibliothèque",
      text: "Les réglages principaux et des préréglages en un clic, dans la Bibliothèque de Zen : Windows 11, Microsoft Edge, Barre des tâches, Arc et Compact.",
      action: "Ouvrir les Paramètres rapides",
    },
  },
];
