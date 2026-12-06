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
export const SCENE_INDEX_MAP: ReadonlyMap<string, number> = new Map(SCENES.map((s, i) => [s.id, i]))
export const SPRING_SHEET = { type: 'spring' as const, visualDuration: 0.24, bounce: 0 }
export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')
