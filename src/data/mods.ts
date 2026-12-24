import data from "./compatible-mods.json";

export interface CompatibleMod {
  name: string;
  id: string;
  repo: string;
  status: "supported" | "partial" | "conflict" | "breaks";
  summary: string;
  tested: { zenFluent: string; version: string };
}

const all = (data as { mods: CompatibleMod[] }).mods;

const byName = (a: CompatibleMod, b: CompatibleMod) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" });

/** The mods that work with Zen Fluent. */
export const compatibleMods = all
  .filter((mod) => mod.status === "supported" || mod.status === "partial")
  .sort(byName);

/** Two styles for one part of Zen: some of it looks wrong. */
export const conflictingMods = all
  .filter((mod) => mod.status === "conflict")
  .sort(byName);

/** Whole themes, which replace Zen's look as Zen Fluent does. */
export const wholeThemes = all
  .filter((mod) => mod.status === "breaks")
  .sort(byName);

/** The mods with a section of their own in docs/compatibility.md. The other
 * ones are Vertex Mods, under one heading. */
const ownSection = new Set([
  "advanced-tab-groups",
  "zenlibrarytweaks",
  "glance-plus",
  "zen-second-sidebar-enhanced",
  "zen-command-palette",
  "zen-calmer-context-menu",
  "betterzengradientpicker",
  "zen-easel",
]);

/** GitHub's heading anchor for a mod's section in docs/compatibility.md. */
export function docsAnchor(name: string) {
  const anchor = name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/ /g, "-");
  return ownSection.has(anchor) ? anchor : "vertex-mods";
}
