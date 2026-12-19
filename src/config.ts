export const SITE_URL = 'https://ocularcamera.com'
export const APP_STORE_URL = 'https://apps.apple.com/app/apple-store/id6838634493?pt=129860012&ct=site-hero&mt=8'
export const SUPPORT_EMAIL = 'support@ocularcamera.com'
export const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
export type SceneId = 'start' | 'stocks' | 'filmroll' | 'prohud' | 'darkroom' | 'privacy'
export interface SceneMeta { readonly id: SceneId; readonly code: string; readonly label: string }
export const SCENES = [
  { id: 'start', code: '00A', label: 'Start' },
  { id: 'stocks', code: '01A', label: 'Stocks' },
  { id: 'filmroll', code: '02A', label: 'Film Roll' },
  { id: 'prohud', code: '03A', label: 'Pro HUD' },
  { id: 'darkroom', code: '04A', label: 'Darkroom' },
  { id: 'privacy', code: '05A', label: 'Privacy & Pro' },
] as const satisfies readonly SceneMeta[]
export const FRAME_CENTERS = [0.0, 0.28, 0.46, 0.64, 0.82, 1.0] as const
export const CANISTER_SETTLE_AT = 0.145
export const SPRING_SHEET = { type: 'spring' as const, visualDuration: 0.24, bounce: 0 }
export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

export const HERO_SIZES = '(min-width: 1445px) 520px, (min-width: 889px) 36vw, (min-width: 560px) 320px, 86vw'
const srcSet = (slug: string, width: number, ext: 'avif' | 'webp') =>
  [640, 960, 1280].filter((w) => w < width).concat(width).map((w) => `/photos/${slug}-${w}.${ext} ${w}w`).join(', ')
export const PHOTOS = ([
  ['boulevard', 'golden-clouds-boulevard', 768, 'Golden Boulevard', 'CC · 50mm · Golden Skin', '50% 56%'],
  ['canal', 'autumn-canal-reflection', 1148, 'Autumn Canal', 'CN · 24mm · DR400', '50% 54%'],
  ['neon', 'rainy-night-neon-street', 1280, 'Rainy Neon', 'CN · 35mm · DR400', '50% 55%'],
  ['brick', 'waterfront-sunset-brick', 1280, 'Brick Sunset', 'CC · 24mm · Halation', '50% 48%'],
  ['warship', 'historic-timber-warship', 768, 'Timber Hull', 'CC · 24mm · −0.5 EV', '50% 52%'],
  ['corner', 'blue-hour-street-corner', 665, 'Blue Hour Corner', 'CC · 24mm · DR400', '50% 54%'],
  ['alley', 'rainy-alley-string-lights', 724, 'Lantern Alley', 'CN · 35mm · Amber Street', '50% 52%'],
  ['ferry', 'ferry-window-skyline', 768, 'Ferry Window', 'CC · 77mm · −1.9 EV', '46% 52%'],
  ['twilight', 'twilight-promenade-halation', 768, 'Frosty Twilight', 'CC · 24mm · Halation', '50% 50%'],
] as const).map(([id, slug, width, name, exif, objectPosition]) => ({
  id, name, exif, src: `/photos/${slug}-${Math.min(960, width)}.webp`,
  avifSrcSet: srcSet(slug, width, 'avif'), webpSrcSet: srcSet(slug, width, 'webp'), objectPosition,
}))
