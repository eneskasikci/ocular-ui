# Ocular Camera site

[Ocular Camera](https://ocularcamera.com) is a film recipe and RAW camera app for iPhone and iPad. Its site opens with a gallery, followed by five film frames, a Free and Pro comparison, and privacy and download information.

## Develop

Use Node.js 22 or later and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

A fresh checkout can run the site and test the layout. For the full gallery and film samples, see [Photography](#photography).

## Check a change

```sh
npm run lint
npm test
npm run build
npm run check:ios
npx playwright install chromium --only-shell
npm run test:browser
```

The browser suite starts its own Vite preview using the existing production build. Rebuild after edits. The suite checks five viewport sizes from 375×667 through 1440×900 and a reduced-motion desktop session. It exercises stock controls, navigation, keyboard focus, comparison zoom, the language switcher and the App Store link. CI runs lint, unit tests, the build and Chromium checks on pull requests and pushes to main.

To verify iOS parity, confirm that `../Ocular/scripts/sync-ocular-site.py` exists. The check skips when the sibling checkout is missing. Run `npm run sync:ios` to regenerate `src/generated/ocularSpec.ts` and synced assets from Ocular, then inspect the diff and rerun the checks.

## Where to make changes

| File | Responsibility |
| --- | --- |
| `src/main.tsx` | Locale resolution and React bootstrap |
| `src/config.ts` | Shared links, scene IDs, frame positions and photo metadata |
| `src/components/App.tsx` | Locale and Motion providers |
| `src/components/HeroSlideshow.tsx` | Responsive gallery, pause, drag and arrow controls |
| `src/components/FilmStrip.tsx` | Page composition and scrolling filmstrip |
| `src/components/useFilmNavigation.ts` | Viewport selection, fragment navigation and active frame |
| `src/components/FilmFrame.tsx` | Frame layout, rails and labels |
| `src/components/StockProofSwitcher.tsx` | Five renderings of the same scene |
| `src/components/Capture.tsx` | Native dialogs and Free/Pro and RAW range controls |
| `src/components/TiersStage.tsx` | Aligned plan comparison and trial information |
| `src/components/PrivacyStage.tsx` | Privacy and final download section |
| `src/styles/app.css` | Tailwind theme, local fonts, snapping and motion preferences |

The site uses React, TypeScript, Vite, Tailwind CSS and Motion. At 1100×850 and above, native scroll snapping drives the sticky filmstrip. Shorter or narrower screens and visitors who prefer reduced motion get the stacked layout. Keep the media queries in the navigation hook and stylesheet aligned.

## Languages and static pages

Keep the ten message modules in `src/i18n/locales/` aligned. Vitest checks keys, placeholders, plan rows and sitemap output. The build runs `scripts/build-seo-pages.mjs` for the static content pages and the Vite plugin in `scripts/vite-i18n-static.ts` for localized HTML, hreflang, JSON-LD, fallback content and the sitemap.

## Photography

Gallery originals in `photos-src/` and generated variants in `public/photos/` stay local. On the publishing Mac, `scripts/build-photos.sh` uses sips, cwebp and avifenc to generate responsive WebP and AVIF files. The five stock-proof WebPs also need to be present in `public/photos/`. The browser suite checks stock image decoding when the local samples are available.

App captures and the two web-sized ceiling images live in `public/captures/`. The RAW comparison pairs a DNG preview with the matching Ocular HEIC export. Keep source files outside the public directory and strip metadata when encoding web copies.

## Deployment

Publishing to Cloudflare Pages is separate from merging into main. On the Mac with the local photography, `./deploy.sh` checks source files, generates and verifies gallery variants, runs lint and the production build, then uploads `dist/` using Wrangler. The script is local and git-ignored. Keep automatic Git deployments disabled while gallery assets are local.

## Licence

No project licence has been selected. Self-hosted fonts retain their SIL OFL 1.1 licence.
