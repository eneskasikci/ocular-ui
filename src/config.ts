export const SITE_URL = 'https://ocularcamera.com'
export const APP_STORE_URL = 'https://apps.apple.com/app/apple-store/id6838634493?pt=129860012&ct=site-hero&mt=8'
export const SUPPORT_EMAIL = 'support@ocularcamera.com'
export const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'

export type BackdropId = 'silk' | 'prism' | 'crescent' | 'horizon' | 'meridian' | 'reel' | 'aperture'
export type SceneId = 'top' | 'camera' | 'recipes' | 'capture' | 'raw' | 'tiers' | 'download'

export interface SceneMeta {
  readonly id: SceneId
  readonly label: string
  readonly backdrop: BackdropId
}

/** The seven scenes, in order. Drives the backdrop and the header counter. */
export const SCENES = [
  { id: 'top', label: 'Ocular', backdrop: 'silk' },
  { id: 'camera', label: 'Camera', backdrop: 'silk' },
  { id: 'recipes', label: 'Recipes', backdrop: 'crescent' },
  { id: 'capture', label: 'Capture', backdrop: 'prism' },
  { id: 'raw', label: 'Darkroom', backdrop: 'horizon' },
  { id: 'tiers', label: 'Free & Pro', backdrop: 'silk' },
  { id: 'download', label: 'Get it', backdrop: 'meridian' },
] as const satisfies readonly SceneMeta[]

export const SCENE_INDEX_MAP: ReadonlyMap<string, number> = new Map(SCENES.map((s, i) => [s.id, i]))
export const RAW_SCENE_INDEX = SCENE_INDEX_MAP.get('raw') ?? 4
