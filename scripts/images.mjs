// Converts the PNG captures of Zen to WebP for the site.
// Usage: npm run images -- <folder of the PNG captures>
// Headless captures leave the Mica areas see-through (Windows paints Mica
// behind the window): they get the solid color Mica falls back to.
import { readdir, mkdir } from "node:fs/promises";
import { join, basename, extname } from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) {
  console.error("Usage: npm run images -- <folder of the PNG captures>");
  process.exit(1);
}

const isDark = (name) => /dark/.test(name) || name === "settings-window";
const isPair = (name) => /^zen-(default|fluent)-/.test(name);

await mkdir("public/shots", { recursive: true });
await mkdir("public/compare", { recursive: true });

for (const file of await readdir(src)) {
  if (extname(file) !== ".png") continue;
  const name = basename(file, ".png");
  const out = join("public", isPair(name) ? "compare" : "shots");
  const image = sharp(join(src, file)).flatten({
    background: isDark(name) ? "#202020" : "#f3f3f3",
  });
  // The full size for dense screens, half of it for the others.
  for (const [suffix, width] of [
    ["", 2560],
    ["-1280", 1280],
  ]) {
    await image
      .clone()
      .resize({ width })
      .webp({ quality: 78, effort: 6 })
      .toFile(join(out, `${name}${suffix}.webp`));
  }
  console.log(join(out, `${name}.webp`));
}
