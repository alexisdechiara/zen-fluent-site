import { latest } from "./changelog";

export const SITE_URL = "https://zen-fluent.vercel.app";
export const REPO = "alexisdechiara/zen-fluent";
export const REPO_URL = `https://github.com/${REPO}`;
export const ENHANCED_URL = `${REPO_URL}/tree/main/enhanced`;
export const DOCS_URL = `${REPO_URL}/blob/main/docs`;
export const SINE_URL = "https://github.com/CosmoCreeper/Sine";
export const ZEN_URL = "https://zen-browser.app";
export const MICA_URL = "https://github.com/MicaForEveryone/MicaForEveryone";

/** A page of the mod's docs, in the reader's language (docs/fr). The French
 * headings have other anchors: drop them. */
export const docUrl = (path: string, lang: "en" | "fr") =>
  lang === "fr"
    ? `${DOCS_URL}/fr/${path.replace(/#.*/, "")}`
    : `${DOCS_URL}/${path}`;

/** The Windows installer, attached to each release (`vX.Y.Z` tag). */
export const INSTALLER_URL = `${REPO_URL}/releases/latest/download/ZenFluentSetup.exe`;
/** The same steps for scripts, without a window. */
export const INSTALLER_SCRIPT_URL = `${REPO_URL}/releases/latest/download/ZenFluentSetup.ps1`;
export const INSTALLER_DOCS_URL = `${REPO_URL}/blob/main/installer/README.md`;

export const VERSION = latest?.version ?? "0.5.2";
export const ZEN_VERSION = "1.27";
/** The oldest Zen the mod and the installer accept. */
export const ZEN_MIN_VERSION = "1.23";
