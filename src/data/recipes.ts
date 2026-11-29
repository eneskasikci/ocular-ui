import { OCULAR_CURATED_RECIPES, OCULAR_FILM_STOCKS, OCULAR_HUD_SPEC } from '../generated/ocularSpec'

export type FilmId = 'std' | 'cc' | 'ac' | 'cn' | 'nn' | 'vv' | 'sep'
export type AllStockId = (typeof OCULAR_FILM_STOCKS)[number]['id']
export type PhoneRecipeId = AllStockId | 'cam' | 'r1' | 'r2' | 'r3'
export type DrMode = (typeof OCULAR_HUD_SPEC.drModes)[number]
export type AspectId = (typeof OCULAR_HUD_SPEC.aspectRatios)[number]['id']
export type GrainLevel = 'off' | 'weak' | 'strong'
export type QGrainLevel = 'off' | 'weakSmall' | 'weakLarge' | 'strongSmall' | 'strongLarge'
export type ColorChromeLevel = 'OFF' | 'WEAK' | 'STRG'
export type HalationLevel = 'off' | 'weak' | 'strong'
export type MonochromeFilter = (typeof OCULAR_HUD_SPEC.monoFilters)[number]['id']
export type FlashMode = (typeof OCULAR_HUD_SPEC.flashModes)[number]
export type FramingGuideMode = (typeof OCULAR_HUD_SPEC.framingGuides)[number]['id']
export type LensMm = (typeof OCULAR_HUD_SPEC.lenses)[number]['mm']
export type ShutterStop = (typeof OCULAR_HUD_SPEC.shutterStops)[number]
export type IsoStop = (typeof OCULAR_HUD_SPEC.isoStops)[number]
export type WbModeId = (typeof OCULAR_HUD_SPEC.wbModes)[number]['id']
export type ProFnId = (typeof OCULAR_HUD_SPEC.proFunctionButtons)[number]['id']
export type QParamId = (typeof OCULAR_HUD_SPEC.quickMenuRows)[number][number]['id']

export type FilmGrade = { readonly brightness: number; readonly contrast: number; readonly saturate: number; readonly sepia: number; readonly grayscale: number; readonly hueRotate: number }
export type FilmTint = { readonly background: string; readonly blendMode: 'soft-light' | 'screen' | 'overlay' | 'multiply' | 'color'; readonly opacity: number }

const g = (brightness = 1, contrast = 1, saturate = 1, sepia = 0, grayscale = 0, hueRotate = 0): FilmGrade => ({
  brightness, contrast, saturate, sepia, grayscale, hueRotate,
})
const tint = (background: string, blendMode: FilmTint['blendMode'], opacity: number): FilmTint => ({ background, blendMode, opacity })
const vis = (swatchGradient: readonly [string, string], grade: FilmGrade, swatch?: readonly [string, string, string], highlightTint?: FilmTint, shadowTint?: FilmTint) => ({
  swatchGradient, grade, swatch, highlightTint, shadowTint,
})

const STOCK_VISUALS: Record<AllStockId, ReturnType<typeof vis>> = {
  std: vis(['#2e3b4e', '#24a876'], g(), ['#3c5a78', '#b84336', '#d8cbb8']),
  cc: vis(['#2b3942', '#7a1c2e'], g(1.02, 1.14, 0.84, 0, 0, -2), ['#435160', '#7c6f64', '#b9ad99'],
    tint('linear-gradient(180deg, rgba(232,238,246,0.24), rgba(242,235,222,0.10) 55%, transparent)', 'soft-light', 0.3),
    tint('linear-gradient(0deg, rgba(28,54,78,0.44), rgba(44,68,90,0.14) 55%, transparent)', 'soft-light', 0.34)),
  ac: vis(['#16181c', '#9ca3af'], g(1.02, 1.24, 1, 0, 1, 0), ['#1e2024', '#6d7076', '#e6e4de'],
    tint('radial-gradient(circle at 50% 30%, rgba(243,241,236,0.35), transparent 75%)', 'soft-light', 0.3),
    tint('linear-gradient(180deg, transparent, rgba(11,12,14,0.55))', 'multiply', 0.2)),
  cn: vis(['#214a3e', '#7a1c2e'], g(1.01, 1.16, 0.98, 0.06, 0, -4), ['#1f5052', '#cf6d3a', '#f0cf9b'],
    tint('linear-gradient(160deg, rgba(255,204,132,0.5), rgba(232,131,42,0.16))', 'soft-light', 0.34),
    tint('linear-gradient(0deg, rgba(16,58,62,0.7), rgba(20,48,54,0.22))', 'soft-light', 0.38)),
  nn: vis(['#8b4e24', '#b52a44'], g(1.01, 1.1, 0.92, 0.14, 0, -6), ['#4d1a27', '#a65e38', '#e8a65a'],
    tint('radial-gradient(90% 70% at 50% 25%, rgba(232,131,42,0.55), rgba(243,190,120,0.2))', 'soft-light', 0.38),
    tint('linear-gradient(0deg, rgba(48,16,26,0.68), rgba(24,20,24,0.2))', 'multiply', 0.22)),
  ra: vis(['#1e3a34', '#24a876'], g(1.01, 1.06, 0.96), undefined,
    tint('linear-gradient(180deg, rgba(243,241,236,0.18), transparent 60%)', 'soft-light', 0.22)),
  et: vis(['#262930', '#3e544c'], g(1.03, 0.9, 0.72, 0.04, 0, -2), undefined, undefined,
    tint('linear-gradient(0deg, rgba(30,44,44,0.36), transparent 65%)', 'soft-light', 0.28)),
  vv: vis(['#7a1c2e', '#24a876'], g(1, 1.1, 1.35, 0, 0, 2), ['#1a4f7a', '#24a876', '#e07a32'],
    tint('linear-gradient(180deg, rgba(255,222,158,0.28), transparent 55%)', 'soft-light', 0.2),
    tint('linear-gradient(0deg, rgba(16,38,62,0.5), transparent 70%)', 'multiply', 0.18)),
  as: vis(['#5c3a45', '#e8832a'], g(1.03, 0.96, 1.06, 0.04, 0, 2), undefined,
    tint('radial-gradient(circle at 50% 35%, rgba(255,228,208,0.32), transparent 72%)', 'soft-light', 0.26)),
  pnh: vis(['#3a3238', '#7a1c2e'], g(1, 1.15, 0.92, 0.02), undefined, undefined,
    tint('linear-gradient(0deg, rgba(24,20,28,0.42), transparent 65%)', 'multiply', 0.2)),
  pns: vis(['#2f333b', '#6b7280'], g(1.02, 0.95, 0.88)),
  sep: vis(['#4a3525', '#e8832a'], g(1, 1.12, 1.05, 0.82, 1, -3), ['#3c281b', '#8d6c4d', '#e4d2b4'],
    tint('radial-gradient(circle at 50% 35%, rgba(244,218,172,0.45), transparent 75%)', 'soft-light', 0.32),
    tint('linear-gradient(0deg, rgba(46,26,14,0.65), transparent)', 'multiply', 0.2)),
}

const STOCK_MAP = Object.fromEntries(OCULAR_FILM_STOCKS.map((s) => [s.id, s])) as Record<AllStockId, (typeof OCULAR_FILM_STOCKS)[number]>

const FEATURED_META: Record<FilmId, readonly [string, DrMode, GrainLevel, boolean]> = {
  std: ['5600K', 'DR100', 'off', false],
  cc: ['5800K −1/+2', 'DR100', 'weak', false],
  ac: ['MONO 0/0', 'DR200', 'weak', false],
  cn: ['6000K +2/−3', 'DR200', 'strong', true],
  nn: ['6200K +3/−4', 'DR200', 'weak', true],
  vv: ['5400K +1/−1', 'DR100', 'off', false],
  sep: ['ARCHIVAL', 'DR200', 'strong', false],
}

export const RECIPES = (Object.keys(FEATURED_META) as FilmId[]).map((id) => {
  const { code, name, tier } = STOCK_MAP[id]
  const [wb, defaultDr, defaultGrain, defaultHalation] = FEATURED_META[id]
  return { id, code, name, tier, wb, defaultDr, defaultGrain, defaultHalation, swatch: STOCK_VISUALS[id].swatch ?? (['#262930', '#7a1c2e', '#f3f1ec'] as const) }
})
export const RECIPE_MAP = Object.fromEntries(RECIPES.map((r) => [r.id, r])) as Record<FilmId, (typeof RECIPES)[number]>

export const NEUTRAL_RECIPE_PARAMS = {
  dr: 'AUTO' as DrMode,
  qGrain: 'off' as QGrainLevel,
  colorChrome: 'OFF' as ColorChromeLevel,
  wbMode: 'auto' as WbModeId,
  wbKelvin: 5600,
  wbRed: 0,
  wbBlue: 0,
  highlightTone: 0,
  shadowTone: 0,
  colorSat: 0,
  sharpness: 0,
  noiseReduction: 0,
  clarity: 0,
  halationLevel: 'off' as HalationLevel,
  monoFilter: 'STD' as MonochromeFilter,
}
export type RecipeSettings = typeof NEUTRAL_RECIPE_PARAMS

const buildPhoneRecipe = (
  meta: { id: PhoneRecipeId; slotCode: string; name: string; stockId: AllStockId; tier: 'free' | 'pro'; params: RecipeSettings },
  kind: 'stock' | 'camera' | 'curated',
) => {
  const stock = STOCK_MAP[meta.stockId]
  const base = { ...STOCK_VISUALS[meta.stockId], ...meta, isMonochrome: stock.isMonochrome, subtitle: stock.subtitle }
  return kind === 'curated' ? ({ ...base, kind, canModify: false } as const) : ({ ...base, kind, canModify: true } as const)
}

export type PhoneRecipe = ReturnType<typeof buildPhoneRecipe>

export const ALL_STOCK_RECIPES: readonly PhoneRecipe[] = OCULAR_FILM_STOCKS.map((s) =>
  buildPhoneRecipe({ id: s.id, slotCode: s.code, name: s.name, stockId: s.id, tier: s.tier, params: NEUTRAL_RECIPE_PARAMS }, 'stock'),
)

export const CURATED_PHONE_RECIPES: readonly PhoneRecipe[] = [
  OCULAR_CURATED_RECIPES.plainCamera,
  ...OCULAR_CURATED_RECIPES.curatedPresets,
].map((p) =>
  buildPhoneRecipe(
    {
      id: p.id,
      slotCode: p.slotCode,
      name: p.name,
      stockId: p.stockId,
      tier: 'free',
      params: {
        dr: p.dynamicRange, qGrain: p.grain, colorChrome: p.colorChrome, wbMode: p.wbMode, wbKelvin: p.wbKelvin,
        wbRed: p.wbRed, wbBlue: p.wbBlue, highlightTone: p.highlightTone, shadowTone: p.shadowTone, colorSat: p.color,
        sharpness: p.sharpness, noiseReduction: p.noiseReduction, clarity: p.clarity, halationLevel: p.halation, monoFilter: p.monoFilter,
      },
    },
    p.isBuiltInPreset ? 'curated' : 'camera',
  ),
)

export const PHONE_RECIPE_MAP = Object.fromEntries(
  [...ALL_STOCK_RECIPES, ...CURATED_PHONE_RECIPES].map((r) => [r.id, r]),
) as Record<PhoneRecipeId, PhoneRecipe>

export const LENSES: readonly LensMm[] = OCULAR_HUD_SPEC.lenses.map((l) => l.mm)
export const PRIMARY_LENSES: readonly LensMm[] = OCULAR_HUD_SPEC.primaryLenses
export const LENS_SCALE: Record<LensMm, number> = { 13: 1.0, 24: 1.12, 28: 1.24, 35: 1.42, 50: 1.7, 77: 2.08 }

export const HUD_DR_MODES: readonly DrMode[] = OCULAR_HUD_SPEC.drModes
export const DR_MODES: readonly DrMode[] = ['DR100', 'DR200', 'DR400']
export const ASPECT_RATIOS = OCULAR_HUD_SPEC.aspectRatios
export const ASPECT_MAP = Object.fromEntries(ASPECT_RATIOS.map((r) => [r.id, r])) as Record<AspectId, (typeof ASPECT_RATIOS)[number]>
export const WB_MODE_MAP = Object.fromEntries(OCULAR_HUD_SPEC.wbModes.map((m) => [m.id, m])) as Record<WbModeId, (typeof OCULAR_HUD_SPEC.wbModes)[number]>

export const GRAIN_LEVELS: readonly GrainLevel[] = ['off', 'weak', 'strong']
export const Q_GRAIN_OPACITY: Record<QGrainLevel, number> = { off: 0, weakSmall: 0.12, weakLarge: 0.17, strongSmall: 0.24, strongLarge: 0.3 }
export const Q_GRAIN_CODE: Record<QGrainLevel, string> = { off: 'OFF', weakSmall: 'W-S', weakLarge: 'W-L', strongSmall: 'S-S', strongLarge: 'S-L' }

export const TONE_BOUNDS = {
  highlightTone: { min: -2, max: 4, step: 0.5 },
  shadowTone: { min: -2, max: 4, step: 0.5 },
  colorSat: { min: -4, max: 4, step: 1 },
  sharpness: { min: -4, max: 4, step: 1 },
  noiseReduction: { min: -4, max: 4, step: 1 },
  clarity: { min: -5, max: 5, step: 1 },
} as const
export type ToneKey = keyof typeof TONE_BOUNDS

export const RAW_FILTER = 'brightness(0.95) contrast(0.82) saturate(0.72)'

export function buildOpticalFilter(
  recipe: { grade: FilmGrade },
  ev: number,
  dr: DrMode,
  extras?: Partial<Pick<RecipeSettings, 'highlightTone' | 'shadowTone' | 'colorSat' | 'clarity' | 'wbKelvin' | 'wbRed' | 'wbBlue'>>,
): string | undefined {
  const drContrast = dr === 'DR400' ? 0.93 : dr === 'DR200' ? 0.97 : 1
  const drBrightness = dr === 'DR400' ? 1.03 : dr === 'DR200' ? 1.015 : 1
  const evMult = Math.min(1.55, Math.max(0.55, 2 ** (ev * 0.35)))
  const { highlightTone = 0, shadowTone = 0, colorSat = 0, clarity = 0, wbKelvin = 5600, wbRed = 0, wbBlue = 0 } = extras ?? {}

  const brightness = recipe.grade.brightness * drBrightness * evMult * (1 + highlightTone * 0.015 - shadowTone * 0.015)
  const contrast = recipe.grade.contrast * drContrast * (1 + highlightTone * 0.03 + shadowTone * 0.03 + clarity * 0.025)
  const saturate = recipe.grade.saturate * Math.max(0.2, 1 + colorSat * 0.08)
  const sepia = Math.min(1, recipe.grade.sepia + Math.max(0, (wbKelvin - 5600) / 4400) * 0.22 + Math.max(0, wbRed) * 0.015)
  const hueRotate = recipe.grade.hueRotate + (wbBlue - wbRed) * 1.4

  const parts: string[] = []
  if (Math.abs(brightness - 1) > 0.002) parts.push(`brightness(${brightness.toFixed(3)})`)
  if (Math.abs(contrast - 1) > 0.002) parts.push(`contrast(${contrast.toFixed(3)})`)
  if (recipe.grade.grayscale > 0) parts.push(`grayscale(${recipe.grade.grayscale})`)
  if (sepia > 0.002) parts.push(`sepia(${sepia.toFixed(3)})`)
  if (Math.abs(saturate - 1) > 0.002) parts.push(`saturate(${saturate.toFixed(3)})`)
  if (Math.abs(hueRotate) > 0.2) parts.push(`hue-rotate(${hueRotate.toFixed(1)}deg)`)
  return parts.length > 0 ? parts.join(' ') : undefined
}

export const formatEv = (ev: number): string => {
  const r = Math.round(ev * 3) / 3
  return Math.abs(r) < 0.05 ? '+0.0' : `${r < 0 ? '−' : '+'}${Math.abs(r).toFixed(1)}`
}
export const formatSigned = (n: number, digits?: number): string => {
  const s = n === 0 ? 0 : n
  return `${s >= 0 ? '+' : ''}${digits === undefined ? s : s.toFixed(digits)}`
}
export const formatToneSummary = (ht: number, st: number): string =>
  Math.abs(ht) < 0.05 && Math.abs(st) < 0.05 ? '0 / 0' : `H${formatSigned(Math.round(ht))} S${formatSigned(Math.round(st))}`
