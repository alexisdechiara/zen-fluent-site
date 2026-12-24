# Zen Fluent website

The site of [Zen Fluent](https://github.com/alexisdechiara/zen-fluent), the
Fluent / WinUI 3 mod for Zen Browser: <https://zen-fluent.vercel.app>.

Vite, React and TypeScript, deployed on Vercel. No UI framework: the styles
in `src/styles.css` follow WinUI 3 / Fluent 2 tokens, in light and dark.

## Pages

- `/`: overview, with the live demo (a drawing of Zen Fluent that
  works, with dots and cards), the before / after
  slider, the two mods and the install steps.
- `/mods`: features, Zen Fluent Enhanced and the compatible mods.
- `/changelog`: every release.

## Data from the mod's repository

`npm run build` first runs `scripts/sync.mjs`, which pulls from
`alexisdechiara/zen-fluent` (branch `main`):

- `CHANGELOG.md` → `src/data/CHANGELOG.md` (the changelog page and the version
  shown everywhere),
- `enhanced/settings/compatible-mods.json` → `src/data/compatible-mods.json`
  (`conflict` and `breaks` mods go to the "Do not combine" list),
- the release tags → `src/data/tags.json`.

A Vercel redeploy brings these after a release. Written by hand, to update with
each release: `src/data/features.ts` (every feature, its default and its
preference), `ZEN_VERSION` in `src/data/site.ts`, and the texts of the pages. When GitHub cannot be reached,
the committed copies are used.

## Images

- `public/shots/` and `public/compare/` come from PNG captures of Zen at
  2560 x 1600 (a 1280 x 800 window at twice the scale), on a throwaway profile
  with the released version. Refresh them with
  `npm run images -- <folder of the PNG captures>`.
- `public/films/` holds one film per feature and its still (`<id>.mp4`,
  `<id>.webp`, 1600 x 900), listed in `src/data/films.ts`. A film loads only
  when it plays. Give a film that shows something not released yet
  `after: "<last released version>"`: it stays hidden until the next one.
  Encoding: `ffmpeg -i in.mp4 -vf scale=1600:900:flags=lanczos -c:v libx264
-preset slower -crf 27 -tune animation -pix_fmt yuv420p -g 240 -c:a aac
-b:a 96k -movflags +faststart out.mp4`.
- `public/compare/`: the before / after pair (`zen-default-*.webp`,
  `zen-fluent-*.webp`), same window, same size. The pairs are declared in
  `src/data/compare.ts` (a `dark` pair is used in the dark theme when
  present).

## Live demo

`src/components/LiveDemo.tsx` draws the browser with the mod's own values
(`src/live-demo.css`, from `core/src/tokens/`). Cards: `src/data/hotspots.ts`;
tabs, presets and accents: `src/data/liveDemo.ts`, to keep in step with the
mod's `enhanced/quick-settings.json`. Icons: the mod's `core/icons/`, and brand
icons from [Simple Icons](https://simpleicons.org) (CC0). The window leans
1.6° at most towards the mouse (`src/useTilt.ts`), never with reduced motion.

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build && npm run preview
```
