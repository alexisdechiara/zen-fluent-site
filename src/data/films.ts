import settings from "./settings.json";

/** A film of one feature (public/films/<id>.mp4, its still <id>.webp).
 * 1600 x 900, with music; their on-screen words are in English. */
export interface Film {
  id: string;
  name: string;
  text: string;
  /** Shows something this released version does not do yet: the film stays
   * out of the site until a later version is released. */
  after?: string;
  fr: { name: string; text: string };
}

const isNewer = (version: string, than: string) =>
  version.localeCompare(than, "en", { numeric: true }) > 0;

const all: Film[] = [
  {
    id: "materials",
    name: "Mica, Mica Alt, Acrylic",
    text: "The sidebar takes the color of your wallpaper, or lets the desktop show through.",
    fr: {
      name: "Mica, Mica Alt, Acrylic",
      text: "La barre latérale prend la couleur du fond d'écran, ou laisse voir le bureau.",
    },
  },
  {
    id: "light-dark",
    name: "Light and dark",
    text: "Both modes are drawn with the same care, and sites that have a dark theme follow.",
    fr: {
      name: "Clair et sombre",
      text: "Les deux modes sont dessinés avec le même soin, et les sites qui ont un thème sombre suivent.",
    },
  },
  {
    id: "adaptive-color",
    name: "Color from the site",
    text: "The accent, or the whole window, takes a tint of the page you read.",
    fr: {
      name: "La couleur du site",
      text: "L'accent, ou toute la fenêtre, prend une teinte de la page que vous lisez.",
    },
  },
  {
    id: "spaces",
    name: "A look per space",
    text: "Work in dark blue, home in light orange: the look changes with the space.",
    fr: {
      name: "Un style par espace",
      text: "Le travail en bleu sombre, la maison en orange clair : le style change avec l'espace.",
    },
  },
  {
    id: "snap",
    name: "Snap layouts",
    text: "Pick one of six layouts, then the tabs that fill it.",
    fr: {
      name: "Dispositions d'ancrage",
      text: "Choisissez une des six dispositions, puis les onglets qui la remplissent.",
    },
  },
  {
    id: "tabs",
    name: "Ctrl+Tab, with previews",
    text: "Switch as with Alt+Tab, hover a tab to see its page, hold Ctrl for the numbers.",
    fr: {
      name: "Ctrl+Tab, avec aperçus",
      text: "Changez d'onglet comme avec Alt+Tab, survolez-en un pour voir sa page, maintenez Ctrl pour les numéros.",
    },
  },
  {
    id: "sleeping-tabs",
    name: "Sleeping tabs",
    text: "See what each tab costs in memory, and put the others to sleep.",
    fr: {
      name: "Onglets en veille",
      text: "Voyez ce que chaque onglet coûte en mémoire, et mettez les autres en veille.",
    },
  },
  {
    id: "focus",
    name: "Focus sessions",
    text: "A timer that hides the sidebar, mutes tabs and holds back distracting sites.",
    fr: {
      name: "Sessions de concentration",
      text: "Un minuteur qui masque la barre latérale, coupe le son des onglets et retient les sites qui distraient.",
    },
  },
  {
    id: "downloads",
    name: "Downloads",
    text: "A card for each file while it downloads: pause it, resume it, forget it.",
    fr: {
      name: "Téléchargements",
      text: "Une carte par fichier pendant le téléchargement : mettez en pause, reprenez, oubliez.",
    },
  },
  {
    id: "vpn",
    name: "VPN and private session",
    text: "A shield while your VPN is on, a reminder in private windows when it is not.",
    fr: {
      name: "VPN et session privée",
      text: "Un bouclier quand votre VPN est actif, un rappel en fenêtre privée quand il ne l'est pas.",
    },
  },
  {
    id: "extensions",
    name: "Extensions",
    text: "One row for their buttons, with the place, the size and the badges you choose.",
    fr: {
      name: "Extensions",
      text: "Une rangée pour leurs boutons, à la place, à la taille et avec les badges que vous choisissez.",
    },
  },
  {
    // 0.5.2 loses three of these tabs on Zen 1.27 and later.
    id: "library",
    after: "0.5.2",
    name: "The whole Library",
    text: "Media, downloads and history, then widgets, focus and quick settings.",
    fr: {
      name: "Toute la Bibliothèque",
      text: "Médias, téléchargements et historique, puis widgets, concentration et paramètres rapides.",
    },
  },
  {
    id: "settings",
    name: "Settings you see at once",
    text: "Pick a color, a shape or a ready-made theme: the browser beside changes as you click.",
    fr: {
      name: "Des réglages visibles aussitôt",
      text: "Choisissez une couleur, une forme ou un thème prêt à l'emploi : le navigateur change à chaque clic.",
    },
  },
  {
    id: "welcome",
    name: "A short tour to start",
    text: "The first launch asks for your look, your color and the extras you want. Skip any step.",
    fr: {
      name: "Une courte visite pour commencer",
      text: "Le premier démarrage demande votre style, votre couleur et les extras voulus. Chaque étape se passe.",
    },
  },
  {
    id: "ai",
    name: "AI on your terms",
    text: "The assistant you prefer beside the page, or every AI feature blocked. Off until you decide.",
    fr: {
      name: "L'IA à vos conditions",
      text: "L'assistant de votre choix à côté de la page, ou toute l'IA bloquée. Rien n'est activé sans vous.",
    },
  },
];

const films = all.filter(
  (film) => !film.after || isNewer(settings.version, film.after),
);

export const filmById = (id: string) => films.find((film) => film.id === id);

export interface Chapter {
  id: string;
  lead: string;
  rest: string;
  link: string;
  linkLabel: string;
  films: Film[];
  fr: { lead: string; rest: string; linkLabel: string };
}

const pick = (...ids: string[]) =>
  films.filter((film) => ids.includes(film.id));

/** The home page's films, four at most in a chapter. */
export const chapters: Chapter[] = [
  {
    id: "look",
    lead: "It belongs on your desktop.",
    rest: "Materials, modes and colors come from Windows, your wallpaper and the sites you read.",
    link: "/docs/features/look",
    linkLabel: "Look and materials",
    films: pick("materials", "light-dark", "adaptive-color", "spaces"),
    fr: {
      lead: "À sa place sur votre bureau.",
      rest: "Matériaux, modes et couleurs viennent de Windows, de votre fond d'écran et des sites que vous lisez.",
      linkLabel: "Style et matériaux",
    },
  },
  {
    id: "tabs",
    lead: "Many tabs, one thing at a time.",
    rest: "Line them up, find the right one, and let the others rest.",
    link: "/docs/features/sidebar",
    linkLabel: "Sidebar and tabs",
    films: pick("snap", "tabs", "sleeping-tabs", "focus"),
    fr: {
      lead: "Beaucoup d'onglets, une chose à la fois.",
      rest: "Rangez‑les côte à côte, retrouvez le bon et laissez les autres se reposer.",
      linkLabel: "Barre latérale et onglets",
    },
  },
  {
    id: "sidebar",
    lead: "A sidebar that keeps you posted.",
    rest: "Cards show up when something happens, and leave when it is over.",
    link: "/docs/features/productivity",
    linkLabel: "Productivity",
    films: pick("downloads", "vpn", "extensions", "library"),
    fr: {
      lead: "Une barre latérale qui vous tient au courant.",
      rest: "Des cartes arrivent quand il se passe quelque chose, et repartent quand c'est fini.",
      linkLabel: "Productivité",
    },
  },
  {
    id: "yours",
    lead: "Yours in a few clicks.",
    rest: "Start from a ready‑made theme, then change only what you care about.",
    link: "/docs/features/settings",
    linkLabel: "Settings",
    films: pick("settings", "welcome", "ai"),
    fr: {
      lead: "À vous en quelques clics.",
      rest: "Partez d'un thème prêt à l'emploi, puis ne changez que ce qui compte pour vous.",
      linkLabel: "Réglages",
    },
  },
];
