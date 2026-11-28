import { useCallback, useMemo, useRef, useState } from 'react'
import { PHOTO_MAP, PHOTOS, type PhotoId } from '../data/photos'
import {
  ASPECT_RATIOS,
  HUD_DR_MODES,
  PHONE_RECIPE_MAP,
  RECIPE_MAP,
  type AspectId,
  type ColorChromeLevel,
  type DrMode,
  type FilmId,
  type FlashMode,
  type FramingGuideMode,
  type GrainLevel,
  type HalationLevel,
  type LensMm,
  type MonochromeFilter,
  type PhoneRecipe,
  type PhoneRecipeId,
  type QGrainLevel,
} from '../data/recipes'
import { OCULAR_CURATED_RECIPES, OCULAR_HUD_SPEC } from '../generated/ocularSpec'

export type HudLayout = 'free' | 'pro'
export type ActiveExposureControl = 'shutterSpeed' | 'iso' | 'ev' | 'whiteBalance'
export type CameraController = ReturnType<typeof useCameraState>

/** The per-recipe image settings a phone recipe preloads and the user can then tweak. */
interface RecipeSettings {
  dr: DrMode
  qGrain: QGrainLevel
  colorChrome: ColorChromeLevel
  wbMode: string
  wbKelvin: number
  wbRed: number
  wbBlue: number
  highlightTone: number
  shadowTone: number
  colorSat: number
  sharpness: number
  noiseReduction: number
  clarity: number
  halationLevel: HalationLevel
  monoFilter: MonochromeFilter
}

type ToneKey = 'highlightTone' | 'shadowTone' | 'colorSat' | 'sharpness' | 'noiseReduction' | 'clarity'

const NEUTRAL_WB = { wbMode: 'auto', wbKelvin: 5600, wbRed: 0, wbBlue: 0 } as const

const NEUTRAL_SETTINGS: RecipeSettings = {
  dr: 'AUTO',
  qGrain: 'off',
  colorChrome: 'OFF',
  ...NEUTRAL_WB,
  highlightTone: 0,
  shadowTone: 0,
  colorSat: 0,
  sharpness: 0,
  noiseReduction: 0,
  clarity: 0,
  halationLevel: 'off',
  monoFilter: 'STD',
}

function settingsFrom(r: PhoneRecipe): RecipeSettings {
  return {
    dr: r.dynamicRange,
    qGrain: r.grain,
    colorChrome: r.colorChrome,
    wbMode: r.wbMode,
    wbKelvin: r.wbKelvin,
    wbRed: r.wbRed,
    wbBlue: r.wbBlue,
    highlightTone: r.highlightTone,
    shadowTone: r.shadowTone,
    colorSat: r.color,
    sharpness: r.sharpness,
    noiseReduction: r.noiseReduction,
    clarity: r.clarity,
    halationLevel: r.halation,
    monoFilter: r.monoFilter,
  }
}

const Q_GRAIN_ORDER: readonly QGrainLevel[] = ['off', 'weakSmall', 'weakLarge', 'strongSmall', 'strongLarge']
const HALATION_ORDER: readonly HalationLevel[] = ['off', 'weak', 'strong']
const MONO_ORDER: readonly MonochromeFilter[] = OCULAR_HUD_SPEC.monoFilters.map((m) => m.id) as MonochromeFilter[]
const CC_ORDER: readonly ColorChromeLevel[] = ['OFF', 'WEAK', 'STRG']
const FLASH_ORDER: readonly FlashMode[] = OCULAR_HUD_SPEC.flashModes as unknown as FlashMode[]
const GUIDE_ORDER: readonly FramingGuideMode[] = ['clean', 'ruleOfThirds', 'rangefinder']
const ASPECT_ORDER: readonly AspectId[] = ASPECT_RATIOS.map((r) => r.id)

const DEFAULT_FREE_PINS: PhoneRecipeId[] = OCULAR_CURATED_RECIPES.defaultPinnedDialCodes.map(
  (c) => c.toLowerCase() as PhoneRecipeId,
)
const DEFAULT_PRO_PINS: PhoneRecipeId[] = ['std', 'cc', 'ac', 'cn', 'nn', 'vv', 'sep', 'r1', 'r2', 'r3']

/** Next item after `current` in `order`, wrapping; an unknown `current` yields the first item. */
function cycle<T>(order: readonly T[], current: T): T {
  return order[(order.indexOf(current) + 1) % order.length]
}

function toSimpleGrain(q: QGrainLevel): GrainLevel {
  if (q === 'off') return 'off'
  if (q === 'weakSmall' || q === 'weakLarge') return 'weak'
  return 'strong'
}

function toQGrain(g: GrainLevel): QGrainLevel {
  if (g === 'off') return 'off'
  if (g === 'weak') return 'weakSmall'
  return 'strongLarge'
}

function isFeaturedFilmId(id: string): id is FilmId {
  return id in RECIPE_MAP
}

function photoIndexOf(id: PhotoId): number {
  return Math.max(0, PHOTOS.findIndex((p) => p.id === id))
}

/** Shared camera state and actions driving the interactive phone, panels, and hero. */
export function useCameraState(isRawActive: boolean) {
  const [photoId, setPhotoId] = useState<PhotoId>('boulevard')
  const [filmId, setFilmId] = useState<FilmId>('std')
  const [phoneRecipeId, setPhoneRecipeId] = useState<PhoneRecipeId>('std')
  const [settings, setSettings] = useState<RecipeSettings>(NEUTRAL_SETTINGS)
  const [lens, setLens] = useState<LensMm>(24)
  const [ev, setEv] = useState<number>(0)
  const [aspect, setAspect] = useState<AspectId>('4:3')
  const [shutterSpeed, setShutterSpeed] = useState<string>('AUTO')
  const [iso, setIso] = useState<string>('AUTO')
  const [flashMode, setFlashMode] = useState<FlashMode>('OFF')
  const [framingGuide, setFramingGuide] = useState<FramingGuideMode>('rangefinder')
  const [isFrontCamera, setIsFrontCamera] = useState<boolean>(false)
  const [customPins, setCustomPins] = useState<PhoneRecipeId[] | null>(null)
  const [rawCompareOverride, setRawCompareOverride] = useState<boolean | null>(null)
  const [rawSplit, setRawSplit] = useState<number>(46)
  const [isCapturing, setIsCapturing] = useState<boolean>(false)
  const [shutterFlash, setShutterFlash] = useState<boolean>(false)
  const [screenFlash, setScreenFlash] = useState<boolean>(false)
  const [dynamicIslandStatus, setDynamicIslandStatus] = useState<{ badge: string; title: string } | null>(null)
  const [lookBanner, setLookBanner] = useState<{ slotCode: string; name: string; subtitle: string } | null>(null)
  const [focusKey, setFocusKey] = useState<number>(0)
  const [focusPoint, setFocusPointState] = useState<{ x: number; y: number; locked: boolean }>({
    x: 50,
    y: 50,
    locked: false,
  })
  const [hudLayout, setHudLayoutState] = useState<HudLayout>('free')

  const flashTimer = useRef<number | null>(null)
  const captureTimer = useRef<number | null>(null)
  const toastTimer = useRef<number | null>(null)
  const lookBannerTimer = useRef<number | null>(null)

  // Stable identities: these three are passed on their own to memo'd children.
  const selectPhoto = useCallback((id: PhotoId) => {
    setPhotoId(id)
    setFocusKey((k) => k + 1)
  }, [])

  const stepPhoto = useCallback((dir: -1 | 1) => {
    setPhotoId((id) => PHOTOS[(photoIndexOf(id) + dir + PHOTOS.length) % PHOTOS.length].id)
    setFocusKey((k) => k + 1)
  }, [])

  const setHudLayout = useCallback(
    (next: HudLayout) => {
      setHudLayoutState(next)
      if (next === 'free' && !isRawActive) {
        setRawCompareOverride(null)
      }
    },
    [isRawActive],
  )

  return useMemo(() => {
    const phoneRecipe = PHONE_RECIPE_MAP[phoneRecipeId] ?? PHONE_RECIPE_MAP.std
    const pinnedDialIds: readonly PhoneRecipeId[] =
      customPins ?? (hudLayout === 'pro' ? DEFAULT_PRO_PINS : DEFAULT_FREE_PINS)
    const patch = (p: Partial<RecipeSettings>) => setSettings((s) => ({ ...s, ...p }))

    const selectPhoneRecipe = (id: PhoneRecipeId) => {
      const next = PHONE_RECIPE_MAP[id] ?? PHONE_RECIPE_MAP.std
      setPhoneRecipeId(next.id)
      setFilmId(isFeaturedFilmId(next.stockId) ? next.stockId : 'std')
      setSettings(settingsFrom(next))
    }

    const selectDialRecipe = (id: PhoneRecipeId) => {
      const next = PHONE_RECIPE_MAP[id] ?? PHONE_RECIPE_MAP.std
      selectPhoneRecipe(next.id)
      setLookBanner({ slotCode: next.slotCode, name: next.name, subtitle: next.subtitle })
      if (lookBannerTimer.current) window.clearTimeout(lookBannerTimer.current)
      lookBannerTimer.current = window.setTimeout(() => setLookBanner(null), 1200)
    }

    const selectFilm = (id: FilmId) => {
      const film = RECIPE_MAP[id]
      const pr = PHONE_RECIPE_MAP[id]
      setFilmId(id)
      setPhoneRecipeId(id)
      setSettings((s) => ({
        ...(pr ? settingsFrom(pr) : s),
        dr: film.defaultDr,
        qGrain: toQGrain(film.defaultGrain),
        halationLevel: film.defaultHalation ? 'weak' : 'off',
      }))
    }

    const resetWhiteBalance = () => patch(NEUTRAL_WB)

    const triggerShutter = () => {
      if (isCapturing) return
      setIsCapturing(true)
      if (captureTimer.current) window.clearTimeout(captureTimer.current)
      captureTimer.current = window.setTimeout(() => setIsCapturing(false), 340)

      const ratioLabel = aspect === 'xpan' ? '65:24' : aspect
      setDynamicIslandStatus({
        badge: phoneRecipe.slotCode,
        title: isFrontCamera
          ? `SAVED · FRONT · 1×`
          : hudLayout === 'pro'
            ? `SAVED HEIC+RAW · ${lens}MM`
            : `SAVED · ${lens}MM · ${ratioLabel}`,
      })
      if (flashTimer.current) window.clearTimeout(flashTimer.current)
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
      if (isFrontCamera && flashMode !== 'OFF') {
        setScreenFlash(true)
        flashTimer.current = window.setTimeout(() => setScreenFlash(false), 180)
      } else {
        setShutterFlash(true)
        flashTimer.current = window.setTimeout(() => setShutterFlash(false), 110)
      }
      toastTimer.current = window.setTimeout(() => setDynamicIslandStatus(null), 1900)
    }

    return {
      ...settings,
      photo: PHOTO_MAP[photoId],
      photoIndex: photoIndexOf(photoId),
      recipe: RECIPE_MAP[filmId],
      filmId,
      phoneRecipe,
      lens,
      ev,
      aspect,
      grain: toSimpleGrain(settings.qGrain),
      halation: settings.halationLevel !== 'off',
      shutterSpeed,
      iso,
      flashMode,
      framingGuide,
      isFrontCamera,
      pinnedDialIds,
      rawCompare: rawCompareOverride ?? isRawActive,
      rawSplit,
      isCapturing,
      shutterFlash,
      screenFlash,
      dynamicIslandStatus,
      lookBanner,
      focusKey,
      focusPoint,
      hudLayout,
      selectPhoto,
      stepPhoto,
      selectFilm,
      selectPhoneRecipe,
      selectDialRecipe,
      cycleRecipe: () => selectDialRecipe(cycle(pinnedDialIds, phoneRecipeId)),
      selectLens: (mm: LensMm) => {
        setLens(mm)
        setFocusKey((k) => k + 1)
      },
      toggleCameraPosition: () => {
        setIsFrontCamera((v) => !v)
        setFocusKey((k) => k + 1)
      },
      setEv,
      setDr: (dr: DrMode) => patch({ dr }),
      cycleHudDr: () => patch({ dr: cycle(HUD_DR_MODES, settings.dr) }),
      setAspect,
      cycleAspect: () => setAspect(cycle(ASPECT_ORDER, aspect)),
      setGrain: (g: GrainLevel) => patch({ qGrain: toQGrain(g) }),
      cycleQGrain: () => patch({ qGrain: cycle(Q_GRAIN_ORDER, settings.qGrain) }),
      cycleColorChrome: () => patch({ colorChrome: cycle(CC_ORDER, settings.colorChrome) }),
      toggleHalation: () => setSettings((s) => ({ ...s, halationLevel: s.halationLevel === 'off' ? 'weak' : 'off' })),
      cycleHalationLevel: () => patch({ halationLevel: cycle(HALATION_ORDER, settings.halationLevel) }),
      cycleMonoFilter: () => patch({ monoFilter: cycle(MONO_ORDER, settings.monoFilter) }),
      setShutterSpeed,
      setIso,
      setWbMode: (modeId: string) => {
        const mode = OCULAR_HUD_SPEC.wbModes.find((m) => m.id === modeId)
        patch(mode && modeId !== 'kelvin' ? { wbMode: modeId, wbKelvin: mode.baseKelvin } : { wbMode: modeId })
      },
      setWbKelvin: (k: number) => patch({ wbMode: 'kelvin', wbKelvin: Math.round(k / 100) * 100 }),
      setWbShift: (r: number, b: number) =>
        patch({ wbRed: Math.max(-9, Math.min(9, r)), wbBlue: Math.max(-9, Math.min(9, b)) }),
      resetWhiteBalance,
      setRecipeParam: (key: ToneKey, val: number) => patch({ [key]: val }),
      resetAllRecipeAdjustments: () => {
        if (!phoneRecipe.canModify) return
        setSettings(NEUTRAL_SETTINGS)
        setEv(0)
        if (phoneRecipe.kind === 'stock') {
          setPhoneRecipeId('std')
          setFilmId('std')
        }
      },
      cycleFlashMode: () => setFlashMode(cycle(FLASH_ORDER, flashMode)),
      cycleFramingGuide: () => setFramingGuide(cycle(GUIDE_ORDER, framingGuide)),
      toggleDialPin: (id: PhoneRecipeId) => {
        setCustomPins((prev) => {
          const current = prev ?? (hudLayout === 'pro' ? DEFAULT_PRO_PINS : DEFAULT_FREE_PINS)
          if (current.includes(id)) {
            return current.length > 1 ? current.filter((x) => x !== id) : current
          }
          if (current.length >= 10) return current
          return [...current, id]
        })
      },
      toggleRawCompare: () => setRawCompareOverride((prev) => !(prev ?? isRawActive)),
      setRawSplit: (val: number) => {
        setRawCompareOverride((prev) => prev ?? true)
        setRawSplit(val)
      },
      selectFilmForRaw: (id: FilmId) => {
        setRawCompareOverride((prev) => prev ?? true)
        selectFilm(id)
      },
      setHudLayout,
      setFocusPoint: (pt: { x: number; y: number; locked: boolean }) => {
        setFocusPointState(pt)
        setFocusKey((k) => k + 1)
      },
      triggerShutter,
    }
  }, [
    settings,
    photoId,
    filmId,
    phoneRecipeId,
    lens,
    ev,
    aspect,
    shutterSpeed,
    iso,
    flashMode,
    framingGuide,
    isFrontCamera,
    customPins,
    rawCompareOverride,
    rawSplit,
    isCapturing,
    shutterFlash,
    screenFlash,
    dynamicIslandStatus,
    lookBanner,
    focusKey,
    focusPoint,
    hudLayout,
    isRawActive,
    selectPhoto,
    stepPhoto,
    setHudLayout,
  ])
}
