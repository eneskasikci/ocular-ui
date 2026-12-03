# Ocular Camera site

Marketing site for Ocular Camera, a film-recipe and RAW rangefinder camera app for iPhone and iPad. The production build runs at [ocularcamera.com](https://ocularcamera.com).

The site presents an interactive 7-scene camera simulator. Visitors start at a continuous photo gallery hero, move through an iPhone 18 Pro Max viewfinder with Free and Pro HUD switching, test 12 film looks and hardware capture controls, drag a RAW darkroom comparison wipe, and read Free and Pro tier details. Dedicated `/privacy/` and `/support/` pages ship as static HTML alongside 10 localized landing pages.

## Stack

- Framework. Vite 8, React 19, TypeScript (strict), and Zustand.
- Styling. Tailwind CSS v4 (`@tailwindcss/vite`) with Ocular `@theme` tokens and self-hosted Archivo and Space Grotesk fonts (SIL OFL 1.1).
- UI controls. [Radix UI](https://www.radix-ui.com) (`radix-ui`).
- Motion. [Motion](https://motion.dev) (`motion/react` with `LazyMotion` and `domMax`).
- Quality. Vitest and Oxlint, enforced on push and pull request in `.github/workflows/ci.yml`.
- Hosting. Cloudflare Pages with strict CSP, `Permissions-Policy`, and `HSTS`.

## Develop

Run the commands below from the repository root:

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest unit and i18n parity tests
npm run lint     # Oxlint
npm run build    # type-check and production build into dist/
npm run preview  # serve dist/ locally
```

## Static i18n and SEO

`scripts/vite-i18n-static.ts` runs during `vite build` to emit static HTML shells for 10 locales (`en`, `tr`, `de`, `fr`, `es`, `it`, `ja`, `ko`, `zh-Hans`, and `pt-BR`), bidirectional `hreflang` links, per-locale JSON-LD, `<noscript>` fallbacks, and `dist/sitemap.xml`. `src/i18n/context.test.ts` checks key parity, placeholder parity, and emitted sitemap output across all 10 locales.

## Deploy on Cloudflare Pages

Deployment runs locally via `./deploy.sh` (git-ignored) from a Mac that holds the source photography in `photos-src/`. Keep automatic git builds off in Cloudflare Pages because `photos-src/` and `public/photos/` are git-ignored.

`deploy.sh` runs `scripts/build-photos.sh` (requiring `cwebp` and `avifenc`), checks that every photo path in `src/data/photos.ts` exists on disk, runs `npm run lint` and `npm run build`, and uploads `dist/` with `wrangler pages deploy`. The site uses zero environment variables and zero backend functions.

## App Store link

The single source of truth for the App Store URL is `APP_STORE_URL` in `src/config.ts`.

## Structure

```text
scripts/
	build-photos.sh           generates responsive AVIF and WebP variants from photos-src/
	vite-i18n-static.ts       emits 10 localized HTML shells, hreflang tags, JSON-LD, and sitemap.xml
src/
	config.ts                 site URL, App Store link, support email, EULA link, and 7-scene list
	data/
		photos.ts               sample photographs and responsive srcset metadata
		recipes.ts              CSS film-look approximations and HUD parameter types
	generated/
		ocularSpec.ts           UI knob metadata synced from the iOS app
	hooks/
		useActiveScene.ts       IntersectionObserver scene tracker for vertical flow
		useCameraState.ts       Zustand store for viewfinder simulator state and actions
		useDesktopDeckNav.ts    1-step desktop wheel momentum absorber and keyboard navigation
	i18n/
		I18nProvider.tsx        locale context and message formatting
		context.test.ts         Vitest suite for locale matching, key parity, and sitemap output
		locales/                translation bundles for all 10 locales
	components/
		phone/                  CameraPhone, ViewfinderCanvas, PortraitDeck, PhoneOverlays, shared
		panels/                 RecipesPanel, CapturePanel, RawPanel, and Radix slider and segmented controls
		scenes/                 CameraExperience, DesktopDeck, StaticCameraFlow, SimControls, Tiers, Privacy
		Backdrop.tsx            crossfading full-bleed backdrop canvas and film grain
		Header.tsx              brand lockup, Get the app CTA, and scene counter
		HeroSlideshow.tsx       full-viewport drifting photo gallery hero
		LanguageBanner.tsx      dismissible locale suggestion banner
		LanguageSwitcher.tsx    locale selector menu
		Footer.tsx              footer navigation and legal links
	styles/
		fonts.css               @font-face rules and metric-matched fallbacks
		app.css                 Tailwind CSS v4 @theme tokens, base layer, keyframes, and grain masks
public/                     static /privacy/ and /support/ HTML, 404.html, _headers, _redirects, robots.txt, llms.txt, llms-full.txt, fonts, and icons
```

## Design notes

1. Five backdrop gradients (`Silk`, `Prism`, `Crescent`, `Horizon`, and `Meridian`) crossfade across scenes under a film-grain overlay.
2. Typography matches the iOS app with `Archivo Expanded` for the `OCULAR` wordmark, `Archivo SemiExpanded` for display headings, `Space Grotesk` for body copy, and system monospace for camera telemetry.
3. The color system assigns one role per color: Obsidian (`#111215`) and Graphite (`#262930`) for surfaces, Silver Halide (`#f3f1ec`) for ink, Burgundy (`#7a1c2e`) for brand accents, Amber (`#e8832a`) for active controls and primary CTAs, and Emerald (`#24a876`) for on-device states.
4. The iPhone 18 Pro Max simulator switches between Pro HUD (`F1 DR`, `F2 TONE`, `F3 GRN`, `F4 HAL`, `Q`, 4-cell exposure capsule, and `RAW` darkroom split) and Free HUD (exposure control, `Q Film`, `Pro`, collapsible exposure capsule, and `RANGE` guides), with a rotating film dial and Radix `Dialog` Q-Menu.
5. Desktop viewports at `900px` and wider use a 1-step stationary stage so trackpad momentum does not skip scenes. Smaller viewports and `prefers-reduced-motion` switch to a vertical flow with inline viewfinder monitors.
6. Animations use `transform` and `opacity` only, respect `prefers-reduced-motion`, and fall back to opaque Graphite surfaces under `prefers-reduced-transparency`.

## Licence

Not chosen yet. Self-hosted fonts retain their SIL OFL 1.1 licence.
