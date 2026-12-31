# Ocular Camera site

The website of [Ocular Camera](https://ocularcamera.com), a film recipe and RAW camera app for iPhone and iPad. It is a static [Astro](https://astro.build) site: every page is plain HTML, and only the home page and the question search load a script.

## Develop

Use Node.js 22.18 or later.

```sh
npm ci
npm run dev
```

The photos are personal and stay out of git, so a fresh checkout shows empty frames. See [Photos](#photos).

## Check a change

```sh
npm run lint
npm run check          # types, and every language has every text
npm run build
npm test               # addresses, titles, links and security policy of dist/
npx playwright install chromium --only-shell
npm run test:browser   # uses dist/ as a visitor would
```

The tests read `dist/`, so build first.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/pages/` | One file for each address |
| `src/components/Home.astro` | The sections of the home page |
| `src/layouts/` | `Base` has the document head, `Page` the photo-and-text layout of the other pages |
| `src/data/` | Films, plans, comparisons, questions and structured data |
| `src/i18n/messages/` | The home page texts in ten languages |
| `src/scripts/` | Film dial, scroll animations, shutter, exposure ring and question search |
| `src/styles/` | `base` for every page, then `home` or `page` |
| `public/angled/` | The pages of Angled, a separate app |

`src/data/plans.ts` states what Free and Pro include. Film names and codes come from the app through `src/generated/ocularSpec.ts`; `npm run sync:ios` regenerates that file from the sibling `../Ocular` checkout. The script currently stops, because it still looks for removed pre-redesign files (`QuickMenuGridView.swift`, `QuickMenuPage`, `ViewfinderShortcut.swift`).

## Addresses

Search engines and shared links use these pages, so their addresses, titles and descriptions do not change. `tests/routes.json` lists them and `npm test` checks them, along with the section links such as `/#darkroom`. If a page has to move, add a redirect to `public/_redirects`.

## Languages

Edit the English in `src/i18n/messages/en.json`, delete the changed keys from the other files, and run `npm run translate`. It fills the gaps with the local Ollama model that the app uses, and needs the `../Ocular` checkout. If a translation is wrong, explain the meaning in `src/i18n/notes.json` and translate that key again.

## Photos

`npm run photos` builds `public/photos/` from the originals in `photos-src/`. Both folders are ignored by git. It needs macOS and `brew install webp libavif`. `src/data/photos.ts` lists the full-bleed photos and their widths, and the film stills are in `photos-src/film/`. The four `darkroom-*.webp` frames are one RAW photo developed with the app's own film pipeline, through `../Ocular/scripts/luts/ocular-render.sh`.

## Deploy

Merging to `main` publishes nothing. On the Mac that has the photos, `./deploy.sh` builds, runs every check and uploads `dist/` to Cloudflare Pages. The script is local and ignored by git.

## Licence

No project licence has been selected. The fonts, Archivo and Figtree, use the SIL Open Font License 1.1.
