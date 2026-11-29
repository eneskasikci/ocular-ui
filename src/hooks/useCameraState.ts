import { motionValue } from 'motion/react'
import { create } from 'zustand'
import { PHOTO_INDEX_MAP, PHOTO_MAP, PHOTOS, type PhotoId } from '../data/photos'
import {
  ASPECT_RATIOS, buildOpticalFilter, HUD_DR_MODES, NEUTRAL_RECIPE_PARAMS, PHONE_RECIPE_MAP, RECIPE_MAP, TONE_BOUNDS, WB_MODE_MAP,
  type AspectId, type ColorChromeLevel, type DrMode, type FilmId, type FlashMode, type FramingGuideMode, type GrainLevel,
  type HalationLevel, type IsoStop, type LensMm, type MonochromeFilter, type PhoneRecipe, type PhoneRecipeId,
  type QGrainLevel, type RecipeSettings, type ShutterStop, type ToneKey, type WbModeId,
} from '../data/recipes'
import { OCULAR_CURATED_RECIPES, OCULAR_HUD_SPEC } from '../generated/ocularSpec'

export type HudLayout = 'free' | 'pro'
export type ActiveExposureControl = 'shutterSpeed' | 'iso' | 'ev' | 'whiteBalance'
export type PhoneMenu = 'q' | 'recipe' | 'settings'
export type ActiveFlash = 'none' | 'shutter' | 'screen'
export type PhoneOverlay =
  | null
  | { readonly kind: 'menu'; readonly menu: PhoneMenu }
  | { readonly kind: 'exposure'; readonly control: ActiveExposureControl }
  | { readonly kind: 'focal' }

export type FocusPoint = { readonly x: number; readonly y: number; readonly locked: boolean }
export type DynamicIslandStatus = { readonly badge: string; readonly title: string }
export type LookBanner = { readonly slotCode: string; readonly name: string; readonly subtitle: string }

const NEUTRAL_WB = { wbMode: 'auto' as WbModeId, wbKelvin: 5600, wbRed: 0, wbBlue: 0 } as const
const SETTING_KEYS = Object.keys(NEUTRAL_RECIPE_PARAMS) as readonly (keyof RecipeSettings)[]
const ORDERS = {
  qGrain: ['off', 'weakSmall', 'weakLarge', 'strongSmall', 'strongLarge'] as readonly QGrainLevel[],
  halation: ['off', 'weak', 'strong'] as readonly HalationLevel[],
  mono: OCULAR_HUD_SPEC.monoFilters.map((m) => m.id) as readonly MonochromeFilter[],
  cc: ['OFF', 'WEAK', 'STRG'] as readonly ColorChromeLevel[],
  flash: OCULAR_HUD_SPEC.flashModes as readonly FlashMode[],
  guide: OCULAR_HUD_SPEC.framingGuides.map((g) => g.id) as readonly FramingGuideMode[],
  aspect: ASPECT_RATIOS.map((r) => r.id) as readonly AspectId[],
}
const DEFAULT_PINS: Record<HudLayout, readonly PhoneRecipeId[]> = {
  free: OCULAR_CURATED_RECIPES.defaultPinnedDialCodes.map((c) => c.toLowerCase() as PhoneRecipeId),
  pro: ['std', 'cc', 'ac', 'cn', 'nn', 'vv', 'sep', 'r1', 'r2', 'r3'],
}

const clamp = (v: number, min: number, max: number, fallback = min) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback)
const cycle = <T,>(order: readonly T[], current: T): T => order[(order.indexOf(current) + 1) % order.length]
const toSimpleGrain = (q: QGrainLevel): GrainLevel => (q === 'off' ? 'off' : q.startsWith('weak') ? 'weak' : 'strong')
const toQGrain = (g: GrainLevel): QGrainLevel => (g === 'off' ? 'off' : g === 'weak' ? 'weakSmall' : 'strongLarge')
const computeFilter = (id: PhoneRecipeId, ev: number, s: RecipeSettings) => buildOpticalFilter(PHONE_RECIPE_MAP[id], ev, s.dr, s)
const getPins = (s: { hudLayout: HudLayout; customPinsByLayout: Record<HudLayout, readonly PhoneRecipeId[] | null> }, layout = s.hudLayout) =>
  s.customPinsByLayout[layout] ?? DEFAULT_PINS[layout]
const nextDialAngle = (prev: number, id: PhoneRecipeId, pins: readonly PhoneRecipeId[]) => {
  const target = pins.length > 0 ? -(Math.max(0, pins.indexOf(id)) * (360 / pins.length)) : 0
  return prev + ((((target - prev) % 360) + 540) % 360) - 180
}

/** Shared GPU MotionValue driving the RAW split wipe with zero React re-renders during drag. */
export const rawSplitMv = motionValue(46)

type TimerKey = 'flash' | 'capture' | 'toast' | 'lookBanner'
const timers = new Map<TimerKey, number>()

const clearTimer = (key: TimerKey) => {
  const prev = timers.get(key)
  if (prev !== undefined && typeof window !== 'undefined') window.clearTimeout(prev)
  timers.delete(key)
}
const scheduleTimer = (key: TimerKey, ms: number, fn: () => void) => {
  if (typeof window === 'undefined') return
  clearTimer(key)
  timers.set(key, window.setTimeout(() => { timers.delete(key); fn() }, ms))
}

const INITIAL_STATE = {
  ...NEUTRAL_RECIPE_PARAMS,
  photoId: 'boulevard' as PhotoId,
  phoneRecipeId: 'std' as PhoneRecipeId,
  dialAngle: 0,
  opticalFilter: computeFilter('std', 0, NEUTRAL_RECIPE_PARAMS),
  lens: 24 as LensMm,
  ev: 0,
  aspect: '4:3' as AspectId,
  shutterSpeed: 'AUTO' as ShutterStop,
  iso: 'AUTO' as IsoStop,
  flashMode: 'OFF' as FlashMode,
  framingGuide: 'rangefinder' as FramingGuideMode,
  isFrontCamera: false,
  customPinsByLayout: { free: null, pro: null } as Record<HudLayout, readonly PhoneRecipeId[] | null>,
  isRawScene: false,
  rawCompareOverride: null as boolean | null,
  rawSplit: 46,
  isCapturing: false,
  activeFlash: 'none' as ActiveFlash,
  dynamicIslandStatus: null as DynamicIslandStatus | null,
  lookBanner: null as LookBanner | null,
  focusKey: 0,
  focusPoint: { x: 50, y: 50, locked: false } as FocusPoint,
  hudLayout: 'free' as HudLayout,
  overlay: null as PhoneOverlay,
  freeExposureOpen: false,
}

type CameraData = typeof INITIAL_STATE
type CameraSetter = (partial: Partial<CameraData> | ((s: CameraData) => Partial<CameraData> | CameraData)) => void

function createCameraActions(set: CameraSetter, get: () => CameraData) {
  const patchRecipe = (fn: Partial<RecipeSettings> | ((s: CameraData) => Partial<RecipeSettings>), upgradePro?: (p: Partial<RecipeSettings>) => boolean) =>
    set((s) => {
      if (!PHONE_RECIPE_MAP[s.phoneRecipeId].canModify) return s
      const p = typeof fn === 'function' ? fn(s) : fn
      const hudLayout: HudLayout = upgradePro?.(p) ? 'pro' : s.hudLayout
      const dialAngle = hudLayout !== s.hudLayout ? nextDialAngle(s.dialAngle, s.phoneRecipeId, getPins(s, hudLayout)) : s.dialAngle
      return { ...p, hudLayout, dialAngle, opticalFilter: computeFilter(s.phoneRecipeId, s.ev, { ...s, ...p }) }
    })

  const applyRecipe = (id: PhoneRecipeId, overrides?: Partial<RecipeSettings>, extra?: Partial<CameraData>) =>
    set((s) => {
      const next = PHONE_RECIPE_MAP[id] ?? PHONE_RECIPE_MAP.std
      const params: RecipeSettings = { ...next.params, ...overrides }
      const hudLayout: HudLayout = next.tier === 'pro' || params.halationLevel !== 'off' ? 'pro' : s.hudLayout
      return {
        ...params, ...extra, phoneRecipeId: next.id, hudLayout,
        dialAngle: nextDialAngle(s.dialAngle, next.id, getPins(s, hudLayout)),
        opticalFilter: computeFilter(next.id, s.ev, params),
      }
    })

  const selectDialRecipe = (id: PhoneRecipeId) => {
    const next = PHONE_RECIPE_MAP[id] ?? PHONE_RECIPE_MAP.std
    applyRecipe(next.id, undefined, { lookBanner: { slotCode: next.slotCode, name: next.name, subtitle: next.subtitle } })
    scheduleTimer('lookBanner', 1200, () => set({ lookBanner: null }))
  }

  return {
    selectPhoto: (photoId: PhotoId) => set((s) => ({ photoId, focusKey: s.focusKey + 1 })),
    stepPhoto: (dir: -1 | 1) =>
      set((s) => ({ photoId: PHOTOS[(PHOTO_INDEX_MAP[s.photoId] + dir + PHOTOS.length) % PHOTOS.length].id, focusKey: s.focusKey + 1 })),
    selectFilm: (id: FilmId) => {
      const f = RECIPE_MAP[id]
      applyRecipe(id, { dr: f.defaultDr, qGrain: toQGrain(f.defaultGrain), halationLevel: f.defaultHalation ? 'weak' : 'off' })
    },
    selectPhoneRecipe: (id: PhoneRecipeId) => applyRecipe(id),
    selectDialRecipe,
    cycleRecipe: () => {
      const s = get()
      selectDialRecipe(cycle(s.customPinsByLayout[s.hudLayout] ?? DEFAULT_PINS[s.hudLayout], s.phoneRecipeId))
    },
    editCopyOfRecipe: () =>
      set((s) => {
        const cur = PHONE_RECIPE_MAP[s.phoneRecipeId]
        if (cur.canModify) return s
        const target = PHONE_RECIPE_MAP[cur.stockId]
        const hudLayout: HudLayout = target.tier === 'pro' ? 'pro' : s.hudLayout
        return { phoneRecipeId: target.id, hudLayout, dialAngle: nextDialAngle(s.dialAngle, target.id, getPins(s, hudLayout)), opticalFilter: computeFilter(target.id, s.ev, s) }
      }),
    selectLens: (lens: LensMm) => set((s) => ({ lens, focusKey: s.focusKey + 1 })),
    toggleCameraPosition: () => {
      clearTimer('flash')
      set((s) => ({ isFrontCamera: !s.isFrontCamera, activeFlash: 'none' as ActiveFlash, overlay: null as PhoneOverlay, focusKey: s.focusKey + 1 }))
    },
    setEv: (raw: number) =>
      set((s) => {
        const ev = clamp(Math.round(raw * 3) / 3, -3, 3, 0)
        return ev === s.ev ? s : { ev, opticalFilter: computeFilter(s.phoneRecipeId, ev, s) }
      }),
    setDr: (dr: DrMode) => patchRecipe({ dr }),
    cycleHudDr: () => patchRecipe((s) => ({ dr: cycle(HUD_DR_MODES, s.dr) })),
    setAspect: (aspect: AspectId) => set((s) => ({ aspect, hudLayout: aspect === 'xpan' ? 'pro' : s.hudLayout })),
    cycleAspect: () => set((s) => { const aspect = cycle(ORDERS.aspect, s.aspect); return { aspect, hudLayout: aspect === 'xpan' ? 'pro' : s.hudLayout } }),
    setGrain: (g: GrainLevel) => patchRecipe({ qGrain: toQGrain(g) }),
    cycleQGrain: () => patchRecipe((s) => ({ qGrain: cycle(ORDERS.qGrain, s.qGrain) })),
    cycleColorChrome: () => patchRecipe((s) => ({ colorChrome: cycle(ORDERS.cc, s.colorChrome) })),
    toggleHalation: () => patchRecipe((s) => ({ halationLevel: s.halationLevel === 'off' ? 'weak' : 'off' }), (p) => p.halationLevel !== 'off'),
    cycleHalationLevel: () => patchRecipe((s) => ({ halationLevel: cycle(ORDERS.halation, s.halationLevel) }), (p) => p.halationLevel !== 'off'),
    cycleMonoFilter: () => patchRecipe((s) => ({ monoFilter: cycle(ORDERS.mono, s.monoFilter) })),
    setShutterSpeed: (shutterSpeed: ShutterStop) => set({ shutterSpeed }),
    setIso: (iso: IsoStop) => set({ iso }),
    setWbMode: (wbMode: WbModeId) => patchRecipe(wbMode !== 'kelvin' ? { wbMode, wbKelvin: WB_MODE_MAP[wbMode].baseKelvin } : { wbMode }),
    setWbKelvin: (k: number) => patchRecipe({ wbMode: 'kelvin', wbKelvin: clamp(Math.round(k / 100) * 100, 2500, 10000, 5600) }),
    setWbShift: (r: number, b: number) => patchRecipe({ wbRed: clamp(Math.round(r), -9, 9, 0), wbBlue: clamp(Math.round(b), -9, 9, 0) }),
    resetWhiteBalance: () => patchRecipe(NEUTRAL_WB),
    setRecipeParam: (key: ToneKey, val: number) => patchRecipe({ [key]: clamp(val, TONE_BOUNDS[key].min, TONE_BOUNDS[key].max, 0) }),
    resetAllRecipeAdjustments: () =>
      set((s) =>
        PHONE_RECIPE_MAP[s.phoneRecipeId].canModify
          ? { ...NEUTRAL_RECIPE_PARAMS, ev: 0, opticalFilter: computeFilter(s.phoneRecipeId, 0, NEUTRAL_RECIPE_PARAMS) }
          : s,
      ),
    cycleFlashMode: () => set((s) => ({ flashMode: cycle(ORDERS.flash, s.flashMode) })),
    cycleFramingGuide: () => set((s) => ({ framingGuide: cycle(ORDERS.guide, s.framingGuide) })),
    toggleDialPin: (id: PhoneRecipeId) =>
      set((s) => {
        if (s.hudLayout === 'free' && PHONE_RECIPE_MAP[id].tier === 'pro') return s
        const cur = getPins(s)
        const next = cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : cur.length < 10 ? [...cur, id] : cur
        return next === cur ? s : { customPinsByLayout: { ...s.customPinsByLayout, [s.hudLayout]: next }, dialAngle: nextDialAngle(s.dialAngle, s.phoneRecipeId, next) }
      }),
    setRawScene: (isRawScene: boolean) => set((s) => (s.isRawScene === isRawScene ? s : { isRawScene })),
    toggleRawCompare: () => set((s) => ({ rawCompareOverride: !(s.rawCompareOverride ?? s.isRawScene) })),
    setRawSplitLive: (val: number) => {
      rawSplitMv.set(clamp(Math.round(val), 8, 92, 46))
      const s = get()
      if (!(s.rawCompareOverride ?? s.isRawScene)) set({ rawCompareOverride: true })
    },
    setRawSplit: (val: number) => {
      const rawSplit = clamp(Math.round(val), 8, 92, 46)
      rawSplitMv.set(rawSplit)
      set({ rawCompareOverride: true, rawSplit })
    },
    selectFilmForRaw: (id: FilmId) => {
      const f = RECIPE_MAP[id]
      applyRecipe(id, { dr: f.defaultDr, qGrain: toQGrain(f.defaultGrain), halationLevel: f.defaultHalation ? 'weak' : 'off' }, { rawCompareOverride: true })
    },
    setHudLayout: (hudLayout: HudLayout) =>
      set((s) => {
        const toFree = hudLayout === 'free'
        const dropPro = toFree && PHONE_RECIPE_MAP[s.phoneRecipeId].tier === 'pro'
        const phoneRecipeId: PhoneRecipeId = dropPro ? 'std' : s.phoneRecipeId
        return {
          ...(dropPro ? NEUTRAL_RECIPE_PARAMS : toFree ? { halationLevel: 'off' as HalationLevel } : {}),
          phoneRecipeId, hudLayout,
          aspect: toFree && s.aspect === 'xpan' ? '4:3' : s.aspect,
          dialAngle: nextDialAngle(s.dialAngle, phoneRecipeId, getPins(s, hudLayout)),
          rawCompareOverride: toFree && !s.isRawScene ? null : s.rawCompareOverride,
          overlay: null as PhoneOverlay, freeExposureOpen: false,
          opticalFilter: dropPro ? computeFilter('std', s.ev, NEUTRAL_RECIPE_PARAMS) : s.opticalFilter,
        }
      }),
    setOverlay: (overlay: PhoneOverlay) => set({ overlay }),
    toggleMenu: (menu: PhoneMenu) =>
      set((s) => ({ overlay: s.overlay?.kind === 'menu' && s.overlay.menu === menu ? null : { kind: 'menu', menu } })),
    toggleExposureControl: (control: ActiveExposureControl) =>
      set((s) => ({ overlay: s.overlay?.kind === 'exposure' && s.overlay.control === control ? null : { kind: 'exposure', control } })),
    toggleFreeExposure: () =>
      set((s) => ({ freeExposureOpen: !s.freeExposureOpen, overlay: s.freeExposureOpen && s.overlay?.kind === 'exposure' ? null : s.overlay })),
    setFocusPoint: (pt: FocusPoint) =>
      set((s) => ({ focusPoint: { x: clamp(pt.x, 12, 88, 50), y: clamp(pt.y, 16, 84, 50), locked: pt.locked }, focusKey: s.focusKey + 1 })),
    triggerShutter: () => {
      const s = get()
      if (s.isCapturing) return
      const recipe = PHONE_RECIPE_MAP[s.phoneRecipeId]
      const isScreen = s.isFrontCamera && s.flashMode !== 'OFF'
      set({
        isCapturing: true,
        activeFlash: (isScreen ? 'screen' : 'shutter') as ActiveFlash,
        dynamicIslandStatus: {
          badge: recipe.slotCode,
          title: s.isFrontCamera ? 'SAVED · FRONT · 1×' : s.hudLayout === 'pro' ? `SAVED HEIC+RAW · ${s.lens}MM` : `SAVED · ${s.lens}MM · ${s.aspect === 'xpan' ? '65:24' : s.aspect}`,
        },
      })
      scheduleTimer('capture', 340, () => set({ isCapturing: false }))
      scheduleTimer('flash', isScreen ? 180 : 110, () => set({ activeFlash: 'none' as ActiveFlash }))
      scheduleTimer('toast', 1900, () => set({ dynamicIslandStatus: null }))
    },
  }
}

export type CameraState = CameraData & ReturnType<typeof createCameraActions>

export const useCameraStore = create<CameraState>()((set, get) => ({
  ...INITIAL_STATE,
  ...createCameraActions(set, get),
}))

export const selectPhoto = (s: CameraState) => PHOTO_MAP[s.photoId]
export const selectPhotoIndex = (s: CameraState) => PHOTO_INDEX_MAP[s.photoId]
export const selectPhoneRecipe = (s: CameraState): PhoneRecipe => PHONE_RECIPE_MAP[s.phoneRecipeId]
export const selectFeaturedFilmId = (s: CameraState): FilmId | null => {
  const id = PHONE_RECIPE_MAP[s.phoneRecipeId].stockId
  return id in RECIPE_MAP ? (id as FilmId) : null
}
export const selectPinnedDialIds = (s: CameraState): readonly PhoneRecipeId[] =>
  s.customPinsByLayout[s.hudLayout] ?? DEFAULT_PINS[s.hudLayout]
export const selectRawCompare = (s: CameraState) => s.rawCompareOverride ?? s.isRawScene
export const selectGrain = (s: CameraState) => toSimpleGrain(s.qGrain)
export const selectHalation = (s: CameraState) => s.halationLevel !== 'off'
export const selectHasResettable = (s: CameraState) =>
  PHONE_RECIPE_MAP[s.phoneRecipeId].canModify &&
  (Math.abs(s.ev) > 0.01 || SETTING_KEYS.some((k) => s[k] !== NEUTRAL_RECIPE_PARAMS[k]))
