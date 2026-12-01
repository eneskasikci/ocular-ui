export type PhotoId =
  | 'boulevard'
  | 'canal'
  | 'neon'
  | 'brick'
  | 'warship'
  | 'corner'
  | 'alley'
  | 'ferry'
  | 'twilight'

export interface PhotoAsset {
  readonly id: PhotoId
  readonly name: string
  readonly region: string
  readonly exif: string
  readonly src: string
  readonly avifSrcSet: string
  readonly webpSrcSet: string
  readonly objectPosition: string
  readonly alt: string
}

/** Same rule as scripts/build-photos.sh: 640/960/1280 below the source width, plus the source width. */
const srcSet = (slug: string, width: number, ext: 'avif' | 'webp') =>
  [640, 960, 1280]
    .filter((w) => w < width)
    .concat(width)
    .map((w) => `/photos/${slug}-${w}.${ext} ${w}w`)
    .join(', ')

type PhotoRow = readonly [
  id: PhotoId,
  slug: string,
  width: number,
  name: string,
  region: string,
  exif: string,
  objectPosition: string,
  alt: string,
]

const ROWS: readonly PhotoRow[] = [
  ['boulevard', 'golden-clouds-boulevard', 768, 'Golden Boulevard', 'Calm Chrome', 'CC · 50mm · Golden Skin', '50% 56%', 'Glowing warm dusk clouds over autumn trees lining a quiet boulevard, shot on iPhone with Ocular Calm Chrome at 50mm.'],
  ['canal', 'autumn-canal-reflection', 1148, 'Autumn Canal', 'Color Negative', 'CN · 24mm · DR400', '50% 54%', 'Calm tree-lined canal reflecting autumn foliage and sunlit clouds, shot on iPhone with Ocular Color Negative at 24mm.'],
  ['neon', 'rainy-night-neon-street', 1280, 'Rainy Neon', 'Amber Street', 'CN · 35mm · DR400', '50% 55%', 'Rain-slicked city street at night reflecting crimson signage and streetlamps, shot on iPhone with Ocular Amber Street at 35mm.'],
  ['brick', 'waterfront-sunset-brick', 1280, 'Brick Sunset', 'Halation', 'CC · 24mm · Halation', '50% 48%', 'Red-brick Nordic waterfront buildings silhouetted beneath glowing sunset clouds, shot on iPhone with Ocular Calm Chrome and halation at 24mm.'],
  ['warship', 'historic-timber-warship', 768, 'Timber Hull', 'Golden Skin', 'CC · 24mm · −0.5 EV', '50% 52%', 'Carved oak hull and rigging of a historic wooden warship in dramatic low light, shot on iPhone with Ocular Calm Chrome at 24mm.'],
  ['corner', 'blue-hour-street-corner', 665, 'Blue Hour Corner', 'Halation', 'CC · 24mm · DR400', '50% 54%', 'Quiet European stone street corner and wet crosswalk at blue hour, shot on iPhone with Ocular Calm Chrome at 24mm.'],
  ['alley', 'rainy-alley-string-lights', 724, 'Lantern Alley', 'Amber Street', 'CN · 35mm · Amber Street', '50% 52%', 'Rainy cobblestone alley illuminated by warm overhead string lights at night, shot on iPhone with Ocular Amber Street at 35mm.'],
  ['ferry', 'ferry-window-skyline', 768, 'Ferry Window', 'Golden Skin', 'CC · 77mm · −1.9 EV', '46% 52%', 'City skyline and spire framed through a dark commuter ferry window at dusk, shot on iPhone with Ocular Calm Chrome at 77mm.'],
  ['twilight', 'twilight-promenade-halation', 768, 'Frosty Twilight', 'Halation', 'CC · 24mm · Halation', '50% 50%', 'Snow-dusted waterfront promenade under glowing streetlamp halation at blue hour, shot on iPhone with Ocular Calm Chrome at 24mm.'],
]

/** Matches the hero card widths: w-[86vw] below xs (35rem), clamp(320px,36vw,520px) above. */
export const HERO_SIZES = '(min-width: 1445px) 520px, (min-width: 889px) 36vw, (min-width: 560px) 320px, 86vw'
export const VIEWFINDER_SIZES = '308px'

export const PHOTOS: readonly PhotoAsset[] = ROWS.map(
  ([id, slug, width, name, region, exif, objectPosition, alt]) => ({
    id,
    name,
    region,
    exif,
    src: `/photos/${slug}-${Math.min(960, width)}.webp`,
    avifSrcSet: srcSet(slug, width, 'avif'),
    webpSrcSet: srcSet(slug, width, 'webp'),
    objectPosition,
    alt,
  }),
)

export const PHOTO_MAP = Object.fromEntries(PHOTOS.map((p) => [p.id, p])) as Record<PhotoId, PhotoAsset>
export const PHOTO_INDEX_MAP = Object.fromEntries(PHOTOS.map((p, i) => [p.id, i])) as Record<PhotoId, number>
