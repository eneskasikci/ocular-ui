import type { Question } from './faq.ts'
import type { PhotoSlug } from './photos.ts'
import { PLANS } from './plans.ts'

interface Alternative {
  slug: string
  name: string
  /** Day this page last changed, for the sitemap. */
  updated: string
  photo: PhotoSlug
  title: string
  description: string
  summary: string
  heading: string
  verdict: string
  pick: string
  /** [subject, the other app, Ocular] */
  rows: [string, string, string][]
  faq: Question[]
  /** The App Store page that the claims about the other app come from, and the day it was read. */
  source?: { url: string; read: string }
}

// Claims about other apps stay general and hedged on purpose.
export const ALTERNATIVES: Alternative[] = [
  {
    slug: 'vsco',
    name: 'VSCO',
    updated: '2026-12-30',
    photo: 'waterfront-sunset-brick',
    title: 'VSCO Alternative for iPhone: Film Recipe RAW Camera | Ocular',
    description: 'Looking for a VSCO alternative on iPhone? Ocular Camera is a film-recipe RAW rangefinder camera with 12 live looks, 7 recipe slots, a RAW darkroom, no account and no tracking.',
    summary: `A focused film camera with ${PLANS.filmCount} free looks, ${PLANS.recipeCount} curated recipes, .cube LUT import, one-ring manual controls and a RAW darkroom. No feed, AI tools or account.`,
    heading: 'A VSCO alternative built around the camera, not the feed',
    verdict: `VSCO is an editing and creative platform with 200+ presets on paid plans, AI tools, a community feed and portfolio tools. Ocular is a focused camera. It has no feed, no AI editing and no account, and puts ${PLANS.filmCount} free film looks, ${PLANS.recipeCount} curated recipes, .cube LUT import, one-ring manual controls and a RAW darkroom in one on-device app.`,
    pick: 'Pick VSCO if you want a large preset library, AI editing, a community profile or client galleries. Pick Ocular if you want a film-look camera with Simple and Manual layouts, custom recipes or .cube LUTs, QR recipe sharing, EXIF recipe metadata and no sign-in.',
    rows: [
      ['Main job', 'Editor, presets, AI tools and community', 'Camera with live film recipes, library look editing and a RAW darkroom'],
      ['Live look preview while shooting', 'Yes, preset previews in Capture', `Yes: ${PLANS.filmCount} looks, ${PLANS.recipeCount} recipes and custom .cube LUTs at 60fps`],
      ['Looks, recipes and LUTs', '15 starter presets free, 200+ on paid plans', PLANS.librarySummary],
      ['Recipe parameters', 'Saved edit Recipes, grain, bloom, halation, split tone', '14 parameters: Kelvin WB, R/B shift, tone curve, DR100, DR200, DR400, Color Chrome, grain, monochrome filters and halation'],
      ['Camera controls', 'Not the focus', 'One ring below the frame for shutter, ISO, EV and WB, manual focus with focus peaking, Simple and Manual layouts, 6 prime focal lengths, F1 to F4 keys and 65:24 framing'],
      ['AI editing and community', 'Yes', 'No, by design'],
      ['Account and tracking', 'Account-based', 'No accounts, no analytics SDKs, on-device processing; optional iCloud recipe sync'],
    ],
    faq: [
      { q: 'Is Ocular a VSCO replacement?', a: "For capture and film looks, partly. Ocular replaces the camera and preset step, and also lets you import photos from your library to apply a film look. It does not have VSCO's AI tools, community feed or client galleries." },
      { q: 'Does Ocular have film grain and halation like VSCO?', a: 'Yes. Film grain (Off, Weak or Strong in small or large size) and halation (Pro) preview live in the Ocular viewfinder and save in each recipe.' },
      { q: 'Can I import LUTs or share recipes in Ocular?', a: 'Yes. Ocular Pro imports .cube LUTs so you can shoot with them live or use them in Darkroom. You can also share and import recipes as QR cards or links, with slot C1 free.' },
    ],
  },
  {
    slug: 'halide',
    name: 'Halide',
    updated: '2026-12-30',
    photo: 'blue-hour-street-corner',
    title: 'Halide Alternative for iPhone: Film Recipe RAW Camera | Ocular',
    description: 'Compare Ocular Camera with Halide Mark III: both shoot RAW with film looks. Ocular adds 7 custom recipe slots, a 14-parameter Q-Menu, recipes stored in EXIF and a free tier with no account.',
    summary: `Both shoot RAW with film looks and protect privacy. Ocular centers on ${PLANS.recipeCount} curated recipes, 7 custom slots, .cube LUT import, Simple and Manual layouts and a free tier.`,
    heading: 'A Halide alternative with recipes you can build and re-develop',
    verdict: `Halide Mark III is a capable manual camera with Process Zero, built-in film Looks (with grain and halation toggles), RAW capture and a Photo Lab. Ocular overlaps on RAW, film looks, manual focus peaking and privacy, and differs by centering on film recipes: ${PLANS.recipeCount} curated recipes, slots C1 to C7, a 14-parameter Q-Menu, .cube LUT import and a control deck below the frame.`,
    pick: 'Pick Halide if you want DSLR-style tools such as exposure zebras, a focus loupe, shutter and ISO priority, Process Zero and a photography course. Pick Ocular if you want to build, share and sync film recipes, shoot custom .cube LUTs, switch between Simple and Manual layouts, and re-develop RAW shots in Darkroom.',
    rows: [
      ['Main job', 'Pro manual camera with film Looks and Photo Lab', 'Film-recipe RAW camera with a control deck and built-in darkroom'],
      ['Film looks and recipes', 'Yes: Looks with grain and halation toggles', PLANS.librarySummary],
      ['RAW capture', 'RAW/DNG, including RAW-only', 'Bayer RAW (DNG), Apple ProRAW and RAW + developed pair (Pro)'],
      ['Manual controls', 'Shutter, ISO, priorities, focus peaking, zebras, loupe', 'One ring for shutter, ISO, EV and WB below the frame, manual focus with focus peaking, AF/AE lock, dual-axis level, Simple and Manual layouts'],
      ['Custom recipes', 'Choose a Look and toggle effects', '7 custom slots (C1 free, C2 to C7 on Pro) with 14 Q-Menu parameters, QR sharing and optional iCloud sync'],
      ['RAW darkroom', 'Photo Lab with film effects', 'RAW Darkroom (Pro): swap film looks, recipes or .cube LUTs and tune 14 parameters, original untouched'],
      ['Free tier', 'Check Halide on the App Store for current plans', PLANS.freeSentence],
      ['Privacy', 'No tracking or photo collection', 'No accounts, no analytics SDKs, on-device processing'],
    ],
    faq: [
      { q: 'Can Ocular shoot RAW like Halide?', a: 'Yes, with Ocular Pro on supported devices. It captures Bayer RAW (DNG) and Apple ProRAW, and can save a developed HEIF or JPEG alongside with the active recipe stored in EXIF.' },
      { q: 'Does Ocular have focus peaking or zebras?', a: 'Ocular includes live focus peaking during manual focus (with Yellow, Red or White peaking colors on Pro), plus a camera level and framing guides. It does not have exposure zebras or a focus loupe. If zebras and a loupe matter most, Halide is the stronger fit.' },
      { q: 'Can I import my own .cube LUTs?', a: 'Yes, with Ocular Pro. Import .cube LUT files to preview and shoot with them live in the viewfinder or apply them in RAW Darkroom.' },
    ],
  },
  {
    slug: 'lightroom-mobile',
    name: 'Lightroom Mobile',
    updated: '2026-12-30',
    photo: 'rainy-night-neon-street',
    title: 'Lightroom Mobile Alternative for Film Looks on iPhone | Ocular',
    description: 'Skip the editing queue. Ocular Camera applies a film recipe live while you shoot, saves RAW, and lets you re-develop in-app. No Adobe account, and a free tier with full capture.',
    summary: `Get the film look at capture with ${PLANS.filmCount} free looks, ${PLANS.recipeCount} curated recipes, .cube LUTs and an on-device RAW darkroom. No Adobe account or cloud sync required.`,
    heading: 'A Lightroom Mobile alternative when you want the film look at the shutter',
    verdict: `Lightroom is a full editing suite with masking, cloud sync and an Adobe account. Ocular does not try to replace that. It moves the film-look decision to capture with ${PLANS.filmCount} free looks, ${PLANS.recipeCount} curated recipes and .cube LUT import, lets you apply looks to library photos, and keeps a RAW file to re-develop on-device without an account.`,
    pick: 'Pick Lightroom Mobile if you edit heavily, mask selectively or sync a catalog across devices. Pick Ocular if you want a finished film look straight from the camera, custom .cube LUTs and a lightweight on-device RAW darkroom with no account and a one-time Lifetime option.',
    rows: [
      ['Main job', 'Editor with a camera mode', 'Camera with live film recipes, library look editing and a RAW darkroom'],
      ['Look chosen before the shot', 'Presets are mainly applied in editing', `Yes: ${PLANS.filmCount} looks, ${PLANS.recipeCount} curated recipes and .cube LUTs live in the viewfinder`],
      ['Local adjustments and masking', 'Yes', 'No: global film-recipe parameters (14 controls in Q-Menu)'],
      ['Re-develop a RAW with another film look', 'Adjust manually or apply a preset', 'RAW Darkroom (Pro): pick another film look, recipe or .cube LUT and tune 14 parameters, original untouched'],
      ['Account and cloud', 'Adobe account for most features', 'No accounts, 100% on-device; optional iCloud recipe sync'],
      ['Free tier', 'Check Adobe for current limits', PLANS.freeSentence],
    ],
    faq: [
      { q: 'Can I still edit Ocular photos in Lightroom?', a: 'Yes. Ocular saves standard HEIF, JPEG and DNG files directly to your Apple Photos library, so any editor can open them.' },
      { q: "Is Ocular's darkroom a full editor?", a: 'No. RAW Darkroom (Pro) re-develops a RAW photo with any film look, curated recipe or .cube LUT and tunes 14 parameters, and Edit Look applies film looks to photos from your library. Ocular does not do masking or healing.' },
    ],
  },
  {
    slug: 'apple-camera',
    name: 'the Apple Camera app',
    updated: '2026-12-30',
    photo: 'ferry-window-skyline',
    title: 'Better Than Apple Camera Photographic Styles? Ocular Film Recipes',
    description: 'Want more than Photographic Styles? Ocular Camera adds 12 live film looks, custom recipes with Kelvin, tone curve, grain and halation, plus a RAW darkroom, on iPhone and iPad.',
    summary: `Goes beyond Photographic Styles with ${PLANS.filmCount} free film looks, ${PLANS.recipeCount} curated recipes, .cube LUTs, one-ring manual controls, focus peaking and a RAW darkroom.`,
    heading: "An alternative to Apple Camera's Photographic Styles for film looks",
    verdict: `The built-in Camera app is fast and reliable, and Photographic Styles offers a few tunable looks. Ocular goes further into analog territory with ${PLANS.filmCount} free film looks, ${PLANS.recipeCount} curated recipes, .cube LUT import, grain, halation, one-ring manual controls below the frame and a RAW darkroom.`,
    pick: 'Stay with Apple Camera for quick snapshots. Add Ocular when you want a deliberate film look, Simple or Manual controls below the frame, custom recipes saved in EXIF, or RAW re-development in Darkroom.',
    rows: [
      ['Main job', 'Everyday camera', 'Film-recipe RAW camera with Simple and Manual layouts'],
      ['Custom look presets', 'Photographic Styles', PLANS.librarySummary],
      ['Film grain and halation', 'Not a built-in look control', 'Yes: grain (Weak or Strong, small or large) and halation (Pro), live in the viewfinder'],
      ['Manual camera controls', 'Auto-first', 'One ring below the frame for shutter, ISO, EV and WB, manual focus with focus peaking, AF/AE lock and 6 prime focal lengths'],
      ['White balance Kelvin and R/B shift', 'Limited', 'Kelvin 2500 to 10000 plus an R/B shift grid'],
      ['Re-develop a RAW with another recipe', 'Edit in Photos', 'RAW Darkroom (Pro): swap film looks, recipes or .cube LUTs non-destructively'],
      ['Quick access on iPhone', 'Lock Screen, Control Center, Camera Control', 'Lock Screen widget, Control Center, Action button and Camera Control support'],
      ['Price', 'Included with iPhone', PLANS.priceComparison],
    ],
    faq: [
      { q: 'Does Ocular replace the Camera app?', a: 'It can, for deliberate shooting. Simple layout, the Lock Screen widget, Action button and Camera Control make it quick to open, and many people keep Apple Camera for casual snapshots while opening Ocular for film looks.' },
      { q: 'Are Ocular photos saved to Apple Photos?', a: 'Yes. Photos save directly to your Apple Photos library on your device. Ocular needs no account and uploads nothing; iCloud recipe sync is optional.' },
    ],
  },
  {
    slug: 'mood-camera',
    name: 'mood.camera',
    updated: '2026-12-30',
    photo: 'twilight-promenade-halation',
    title: 'mood.camera Alternative for iPhone: Live Film Looks and RAW | Ocular',
    description: 'Compare Ocular Camera with mood.camera. One shows the film look live before the shot, the other keeps it a surprise. See how they differ on controls, portraits, editing and price.',
    summary: `mood.camera hides the look until after the shot. Ocular shows it live, with ${PLANS.filmCount} free looks, manual controls and a RAW darkroom.`,
    heading: 'A mood.camera alternative that shows the look before you shoot',
    verdict: `mood.camera is a point-and-shoot camera that leaves out a live film preview and editing tools on purpose, so the photo is a surprise. Ocular takes the opposite approach. You see the look in the viewfinder, set the exposure yourself and can change the look afterwards. It has ${PLANS.filmCount} free film looks, ${PLANS.recipeCount} curated recipes, .cube LUT import and a RAW darkroom.`,
    pick: 'Pick mood.camera if you want to shoot without thinking about settings and enjoy the wait for the result. It is also the better choice for portraits with lens-style blur, double exposures and photo sequences, which Ocular does not have. Pick Ocular if you want to see the look first, control shutter, ISO and focus, shoot RAW, or use an iPad.',
    rows: [
      ['Main job', 'Point-and-shoot camera with a finished look and no editing', 'Film-recipe RAW camera with manual controls and a built-in darkroom'],
      ['Live look preview while shooting', 'No, by design: the look appears after the shot', `Yes: ${PLANS.filmCount} looks, ${PLANS.recipeCount} recipes and custom .cube LUTs`],
      ['Looks and presets', '14 color emulations and custom presets', PLANS.librarySummary],
      ['Grain and halation', 'Yes, halation on iPhone 12 or newer', 'Yes: grain is free, halation is Pro, and both preview live'],
      ['Camera controls', 'Exposure dial, default focal lengths, aspect ratios, dynamic range on some iPhones, grid and level', 'One ring for shutter, ISO, EV and WB, manual focus with focus peaking, Simple and Manual layouts'],
      ['Changing the look later', 'No editing tools in the app, by design', 'RAW Darkroom (Pro), and Edit look for photos from your library'],
      ['Portraits, double exposure and sequences', 'Yes: 7 portrait lenses, 7 ways to blend photos and Sequence Mode', 'No'],
      ['Devices', 'iPhone', 'iPhone and iPad'],
      ['Price', '7-day free trial, then free with only the “random” emulation, or a monthly or lifetime purchase', PLANS.priceComparison],
    ],
    faq: [
      { q: 'What is the main difference between Ocular and mood.camera?', a: 'The preview. mood.camera shows the processed photo only after you take it. Ocular shows the film look live in the viewfinder, and lets you develop a RAW photo again with another look on Pro.' },
      { q: 'Can I use Ocular for free after a trial ends?', a: `Yes. The free version has no time limit and includes ${PLANS.free}` },
      { q: 'Does Ocular have portrait lenses or double exposure?', a: 'No. Ocular does not have portrait blur, double exposure or photo sequences. If those matter most to you, mood.camera is the stronger fit.' },
    ],
    source: { url: 'https://apps.apple.com/us/app/mood-camera/id6472954208', read: 'December 30, 2026' },
  },
  {
    slug: 'dazz-cam',
    name: 'Dazz Cam',
    updated: '2026-12-30',
    photo: 'autumn-canal-reflection',
    title: 'Dazz Cam Alternative for iPhone: Film Recipes and RAW | Ocular',
    description: 'Compare Ocular Camera with Dazz Cam. Dazz Cam offers many retro cameras for photos and video. Ocular is a stills camera with live film looks, custom recipes and a RAW darkroom.',
    summary: `Dazz Cam collects retro cameras for photos and video. Ocular is one stills camera with ${PLANS.filmCount} free looks, recipes you can adjust and a RAW darkroom.`,
    heading: 'A Dazz Cam alternative for building your own film look',
    verdict: `Dazz Cam is a collection of vintage-style cameras for photos and video, inspired by classic film cameras from the 80s, with lens and flash accessories. Ocular is a single stills camera built around recipes. You choose from ${PLANS.filmCount} free film looks or ${PLANS.recipeCount} curated recipes, adjust the settings behind them, import .cube LUTs and develop RAW photos again later.`,
    pick: 'Pick Dazz Cam if you want video, a wide choice of retro and compact digital camera styles, or effects such as double exposure, fisheye and starburst. Ocular has none of those. Pick Ocular if you mainly take photos and want to adjust a look in detail, save it as your own recipe, share it as a QR card and develop RAW photos again on your device.',
    rows: [
      ['Main job', 'Collection of vintage-style photo and video cameras', 'Film-recipe RAW camera with a built-in darkroom'],
      ['Video', 'Yes, including 8mm, 16mm and VHS styles', 'No, photos only'],
      ['Looks', 'Film, instant, disposable, toy, CCD and compact digital camera styles, with new ones added over time', PLANS.librarySummary],
      ['Camera controls', 'ISO, shutter speed, exposure compensation, color temperature and tint, focal lengths', 'One ring for shutter, ISO, EV and WB, manual focus with focus peaking, Simple and Manual layouts'],
      ['Effects and accessories', 'Double exposure, fisheye, starburst and prism lenses, ND filter and color flash', 'Grain, halation (Pro) and monochrome filters (Pro)'],
      ['Changing a photo later', 'Save the negative and reprocess exposure and color temperature, on select cameras', 'RAW Darkroom (Pro): swap film looks, recipes or .cube LUTs and tune 14 parameters, original untouched'],
      ['RAW', 'Release notes mention a choice of RAW decoder', 'Bayer RAW (DNG) and Apple ProRAW capture (Pro), on supported devices'],
      ['Photos from your library', 'Yes, on select cameras', 'Yes, with any film look'],
      ['Devices', 'iPhone and iPad', 'iPhone and iPad'],
      ['Price', 'Free to download; Dazz Pro unlocks all cameras and accessories', PLANS.priceComparison],
    ],
    faq: [
      { q: 'Does Ocular record video like Dazz Cam?', a: 'No. Ocular takes photos only. If you want retro video, Dazz Cam is the better choice.' },
      { q: 'Can I make my own look in Ocular?', a: 'Yes. You can adjust 14 parameters, including white balance, tone, dynamic range and grain, and save the result as a recipe. Slot C1 is free, and C2 to C7 are part of Pro.' },
      { q: 'Which film looks are free in Ocular?', a: `All ${PLANS.filmCount} film looks are free, along with ${PLANS.starterRecipeCount} starter recipes, manual controls and 12 MP photos without a watermark.` },
    ],
    source: { url: 'https://apps.apple.com/us/app/dazz-cam-vintage-camera/id1422471180', read: 'December 30, 2026' },
  },
]
