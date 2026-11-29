import { lazy, Suspense, useMemo, useState } from 'react'
import { Crosshair, Grid3x3, Lock, RectangleHorizontal, RefreshCw, Scan, User, Zap, ZapOff } from 'lucide-react'
import { AnimatePresence, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { ToggleGroup } from 'radix-ui'
import { useShallow } from 'zustand/react/shallow'
import {
  ASPECT_MAP, formatEv, formatToneSummary, LENSES, PHONE_RECIPE_MAP, PRIMARY_LENSES, Q_GRAIN_CODE,
  type FramingGuideMode, type LensMm, type ProFnId,
} from '../../data/recipes'
import { OCULAR_HUD_SPEC } from '../../generated/ocularSpec'
import { selectPhoneRecipe, selectPhoto, selectPinnedDialIds, useCameraStore, type ActiveExposureControl } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { EASE_OUT, SPRING_DETENT, SPRING_SHEET } from '../../lib/motion'
import { PhotoPicture } from './shared'

const ExposurePopovers = lazy(() => import('./PhoneOverlays').then((mod) => ({ default: mod.ExposurePopovers })))

const ROW_MOTION = { initial: { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 4 }, transition: { duration: 0.16, ease: EASE_OUT } }
const FN_BASE = 'fn-tile relative flex-1 min-w-0 h-[38px] rounded-[10px] flex flex-col items-center justify-center gap-0.5 px-0.5 cursor-pointer border active:scale-95'
const FN_ON = "active bg-[linear-gradient(180deg,rgba(232,131,42,.18),rgba(17,18,21,.74))] border-amber/68 after:content-[''] after:absolute after:top-1 after:right-1 after:w-1 after:h-1 after:rounded-full after:bg-amber"
const SIMPLE_TILE = 'simple-pill h-[32px] px-2 rounded-[10px] border inline-flex items-center justify-center gap-1 font-mono font-bold text-[8.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer transition-colors active:scale-95'
const PILL_ON = 'bg-amber/18 border-amber/68 text-amber'
const PILL_OFF = 'bg-obsidian/76 border-silver/20 text-silver hover:border-silver/38 hover:bg-graphite/82'
const GUIDE_ICON: Record<FramingGuideMode, typeof Scan> = { clean: Scan, ruleOfThirds: Grid3x3, rangefinder: Crosshair }

function ShutterDeck() {
  const { t } = useI18n()
  const { photo, phoneRecipe, pinnedDialIds, isFrontCamera, isCapturing } = useCameraStore(useShallow((s) => ({
    photo: selectPhoto(s), phoneRecipe: selectPhoneRecipe(s), pinnedDialIds: selectPinnedDialIds(s), isFrontCamera: s.isFrontCamera, isCapturing: s.isCapturing,
  })))
  const { stepPhoto, toggleCameraPosition, triggerShutter, cycleRecipe, selectDialRecipe, toggleMenu } = useCameraStore.getState()

  const dialItems = useMemo(() => {
    const list = pinnedDialIds.map((id) => PHONE_RECIPE_MAP[id]).filter(Boolean)
    const step = list.length > 0 ? 360 / list.length : 360
    return list.map((recipe, i) => { const rad = (i * step * Math.PI) / 180; return { recipe, xPct: 50 + 32 * Math.sin(rad), yPct: 50 - 32 * Math.cos(rad) } })
  }, [pinnedDialIds])

  const filmIndex = Math.max(0, dialItems.findIndex((d) => d.recipe.id === phoneRecipe.id))
  const stepDeg = dialItems.length > 0 ? 360 / dialItems.length : 360
  const [dial, setDial] = useState(() => ({ idx: filmIndex, len: dialItems.length, angle: -(filmIndex * stepDeg) }))
  if (dial.idx !== filmIndex || dial.len !== dialItems.length) {
    const delta = ((((-(filmIndex * stepDeg) - dial.angle) % 360) + 540) % 360) - 180
    setDial({ idx: filmIndex, len: dialItems.length, angle: dial.angle + delta })
  }

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center pt-0.5 px-0.5">
      <div className="flex items-center gap-[5px]">
        <button type="button" onClick={() => stepPhoto(1)} aria-label={t('a11y.switchLocationPhoto', { name: photo.name })} title={t('a11y.switchSamplePhoto')} className="relative w-[38px] h-[38px] p-0 rounded-[11px] overflow-hidden border-[1.5px] border-silver/36 bg-graphite cursor-pointer active:scale-95">
          <PhotoPicture photo={photo} sizes="44px" className="w-full h-full object-cover block" />
          <span className="absolute right-[3px] bottom-[3px] px-1 py-px rounded-[3px] bg-obsidian/75 font-mono font-extrabold text-[6.5px] leading-none text-silver uppercase">{t('phone.roll')}</span>
        </button>
        <button type="button" onClick={toggleCameraPosition} aria-label="Switch Camera" aria-pressed={isFrontCamera} title={isFrontCamera ? 'Front Camera' : 'Rear Camera'} className={cn('w-[34px] h-[34px] rounded-full border flex items-center justify-center p-0 cursor-pointer transition-colors active:scale-95', isFrontCamera ? 'bg-amber/16 border-amber/72 text-amber' : 'bg-obsidian/68 border-silver/20 text-silver/90')}>
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <m.button type="button" onClick={triggerShutter} whileTap={{ scale: 0.9 }} transition={SPRING_DETENT} aria-label={t('a11y.captureFrame')} className="shutter-outer relative w-[52px] h-[52px] p-0 rounded-full bg-obsidian/42 border-[2.5px] border-silver flex items-center justify-center shadow-[0_8px_16px_rgba(0,0,0,.52)] cursor-pointer">
        {isCapturing && (
          <svg viewBox="0 0 52 52" className="absolute -inset-[2.5px] w-[52px] h-[52px] pointer-events-none motion-safe:animate-spin" aria-hidden="true">
            <circle cx="26" cy="26" r="24.5" fill="none" stroke="#e8832a" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="43 120" />
          </svg>
        )}
        <span className={cn('shutter-inner w-10 h-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#a82842_0%,#7a1c2e_68%,#4a101d_100%)] border-[1.5px] border-silver/44 transition-[transform,opacity] duration-150 motion-reduce:transition-none', isCapturing && 'opacity-62 scale-[0.89]')} />
      </m.button>

      <div className="flex justify-end">
        <div className="film-dial-btn relative w-16 h-16">
          <button type="button" onClick={cycleRecipe} aria-label={t('a11y.filmDialLabel', { name: phoneRecipe.name, code: phoneRecipe.slotCode })} title={t('a11y.rotateFilmDial')} className="absolute inset-0 rounded-full p-0 border border-silver/20 bg-[radial-gradient(circle,#181a20_55%,#0d0e12_100%)] shadow-[inset_0_0_0_2.5px_rgba(243,241,236,0.14)] cursor-pointer" />
          <m.div className="absolute inset-0 pointer-events-none" animate={{ rotate: dial.angle }} transition={SPRING_DETENT}>
            {dialItems.map(({ recipe, xPct, yPct }) => (
              <m.button key={recipe.id} type="button" onClick={() => selectDialRecipe(recipe.id)} aria-label={recipe.name} animate={{ rotate: -dial.angle }} transition={SPRING_DETENT} style={{ left: `${xPct}%`, top: `${yPct}%`, x: '-50%', y: '-50%' }} className={cn('pointer-events-auto absolute p-0 border-0 bg-transparent font-mono font-extrabold leading-none cursor-pointer', dialItems.length > 8 ? 'text-[5.5px]' : 'text-[6.2px]', recipe.id === phoneRecipe.id ? 'text-amber' : 'text-silver/56 hover:text-silver')}>
                {recipe.slotCode}
              </m.button>
            ))}
          </m.div>
          <span className="absolute left-1/2 top-[1px] -translate-x-1/2 w-[4px] h-[6px] rounded-full bg-amber pointer-events-none" aria-hidden="true" />
          <button type="button" onClick={() => toggleMenu('recipe')} aria-label="Open Film Recipe Menu" title="Film Recipe Menu" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[30px] h-[30px] rounded-full border border-silver/28 text-silver font-mono font-extrabold text-[6.8px] tracking-[0.06em] flex items-center justify-center p-0 cursor-pointer shadow-[0_3px_6px_rgba(0,0,0,.6)] hover:border-amber active:scale-95" style={{ background: 'radial-gradient(circle at 35% 30%, #2b2e36 0%, #14161b 85%)' }}>FILM</button>
        </div>
      </div>
    </div>
  )
}

export function PortraitDeck({ chromeOpacity, disablePointer = false }: { chromeOpacity?: MotionValue<number>; disablePointer?: boolean }) {
  const { t } = useI18n()
  const st = useCameraStore(useShallow((s) => ({
    phoneRecipe: selectPhoneRecipe(s), hudLayout: s.hudLayout, overlay: s.overlay, freeExposureOpen: s.freeExposureOpen,
    lens: s.lens, ev: s.ev, dr: s.dr, aspect: s.aspect, qGrain: s.qGrain, halationLevel: s.halationLevel,
    highlightTone: s.highlightTone, shadowTone: s.shadowTone, shutterSpeed: s.shutterSpeed, iso: s.iso,
    wbMode: s.wbMode, wbKelvin: s.wbKelvin, wbRed: s.wbRed, wbBlue: s.wbBlue, flashMode: s.flashMode, framingGuide: s.framingGuide, isFrontCamera: s.isFrontCamera,
  })))
  const act = useCameraStore.getState()

  const isFree = st.hudLayout === 'free'
  const qOpen = st.overlay?.kind === 'menu' && st.overlay.menu === 'q'
  const activeControl = st.overlay?.kind === 'exposure' ? st.overlay.control : null
  const focalOpen = st.overlay?.kind === 'focal'
  const showExposure = !isFree || st.freeExposureOpen || activeControl !== null
  const evModified = Math.abs(st.ev) > 0.05
  const isManualExp = st.shutterSpeed !== 'AUTO' || st.iso !== 'AUTO' || evModified
  const isLocked = !st.phoneRecipe.canModify
  const GuideIcon = GUIDE_ICON[st.framingGuide]
  const guideLabel = st.framingGuide === 'clean' ? t('phone.clear') : st.framingGuide === 'ruleOfThirds' ? t('phone.grid') : t('phone.range')
  const visibleLenses = focalOpen ? LENSES : LENSES.filter((mm) => PRIMARY_LENSES.includes(mm) || mm === st.lens)

  const shortcuts: Record<ProFnId, [string, boolean, () => void]> = {
    dynamicRange: [st.dr, st.dr !== 'AUTO', act.cycleHudDr],
    toneCurve: [formatToneSummary(st.highlightTone, st.shadowTone), Math.abs(st.highlightTone) > 0.01 || Math.abs(st.shadowTone) > 0.01, () => act.toggleMenu('q')],
    grain: [Q_GRAIN_CODE[st.qGrain], st.qGrain !== 'off', act.cycleQGrain],
    halation: [st.halationLevel.toUpperCase(), st.halationLevel !== 'off', act.cycleHalationLevel],
  }
  const exposureCells: readonly [ActiveExposureControl, string, string, boolean][] = [
    ['shutterSpeed', st.shutterSpeed === 'AUTO' ? 'SS AUTO' : 'SS', st.shutterSpeed === 'AUTO' ? '1/250' : st.shutterSpeed, st.shutterSpeed !== 'AUTO'],
    ['iso', st.iso === 'AUTO' ? 'ISO AUTO' : 'ISO', st.iso === 'AUTO' ? '100' : st.iso, st.iso !== 'AUTO'],
    ['ev', 'EV', formatEv(st.ev), evModified],
    ['whiteBalance', 'WB', `${st.wbKelvin}K`, st.wbMode !== 'auto' || st.wbRed !== 0 || st.wbBlue !== 0],
  ]
  const flashControl = (
    <>
      <button type="button" onClick={act.cycleFlashMode} aria-label={`${st.isFrontCamera ? 'Screen Flash' : t('a11y.toggleFlash')}: ${st.flashMode}`} title={`${st.isFrontCamera ? 'Screen Flash' : 'Flash'}: ${st.flashMode}`} className={cn('relative w-7 h-7 rounded-full flex items-center justify-center border shrink-0 p-0 cursor-pointer transition-colors active:scale-95', st.flashMode !== 'OFF' ? 'bg-amber/18 border-amber/72 text-amber' : 'bg-obsidian/72 border-silver/20 text-silver/82')}>
        {st.flashMode === 'OFF' ? <ZapOff className="w-3 h-3" aria-hidden="true" /> : <Zap className="w-3 h-3" aria-hidden="true" />}
        {st.flashMode === 'AUTO' && <span className="absolute right-0.5 bottom-0 font-mono font-black text-[6px] leading-none">A</span>}
      </button>
      <div className="w-px h-[22px] bg-silver/22 shrink-0" aria-hidden="true" />
    </>
  )

  return (
    <m.div className="absolute inset-0 pointer-events-none z-18" style={chromeOpacity ? { opacity: chromeOpacity } : undefined}>
      <m.div className="bottom-scrim absolute inset-x-0 bottom-0 h-[210px] bg-[linear-gradient(180deg,rgba(11,12,14,0)_0%,rgba(11,12,14,.38)_32%,rgba(11,12,14,.88)_70%,#050608_100%)] origin-bottom pointer-events-none" initial={false} animate={{ opacity: qOpen ? 0 : 1, scaleY: isFree && !showExposure ? 0.78 : 1 }} transition={SPRING_SHEET} aria-hidden="true" />
      <m.div className="portrait-deck absolute inset-x-0 bottom-3.5 px-[9px] flex flex-col gap-[5px]" initial={false} animate={{ opacity: qOpen ? 0 : 1 }} transition={SPRING_SHEET} style={{ pointerEvents: disablePointer || qOpen ? 'none' : 'auto' }} aria-hidden={qOpen || undefined}>
        <Suspense fallback={null}>
          <AnimatePresence mode="wait">{activeControl && <ExposurePopovers key={activeControl} activeControl={activeControl} onClose={() => act.setOverlay(null)} />}</AnimatePresence>
        </Suspense>

        {activeControl === null && (
          <>
            <div className="flex items-center justify-between gap-[4px]">
              {st.isFrontCamera ? (
                <div className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-full bg-obsidian/84 border border-silver/22">
                  <User className="w-2.5 h-2.5 text-amber" aria-hidden="true" /><span className="font-mono font-extrabold text-[9px] leading-none text-silver/92 whitespace-nowrap">FRONT · 1×</span>
                </div>
              ) : (
                <div className={cn('inline-flex items-center gap-[1px] p-[2px] rounded-full bg-obsidian/84 border border-silver/22', focalOpen && 'flex-1')}>
                  <ToggleGroup.Root type="single" value={String(st.lens)} aria-label={t('a11y.primeFocalLengths')} onValueChange={(v) => { if (!v) act.setOverlay({ kind: 'focal' }); else { act.selectLens(Number(v) as LensMm); act.setOverlay(null) } }} className={cn('flex items-center gap-[1px]', focalOpen && 'flex-1')}>
                    {visibleLenses.map((mm) => {
                      const sel = mm === st.lens
                      return (
                        <ToggleGroup.Item key={mm} value={String(mm)} onClick={() => { if (sel && !focalOpen) act.setOverlay({ kind: 'focal' }); else if (focalOpen) act.setOverlay(null) }} className={cn('h-[26px] border border-transparent rounded-full bg-transparent font-mono leading-none cursor-pointer whitespace-nowrap', focalOpen ? 'flex-1 px-1 text-[8.5px]' : sel ? 'px-2 text-[9px]' : 'px-1.5 text-[8.5px]', sel ? 'font-extrabold text-amber bg-amber/24 border-amber/65' : 'font-semibold text-silver/86 hover:text-silver')}>
                          {sel ? `${mm}mm` : mm}
                        </ToggleGroup.Item>
                      )
                    })}
                  </ToggleGroup.Root>
                  <button type="button" onClick={() => act.setOverlay(focalOpen ? null : { kind: 'focal' })} aria-expanded={focalOpen} aria-label={focalOpen ? 'Hide extra focal lengths' : 'More focal lengths'} className="inline-flex items-center gap-1 h-[26px] pl-1 pr-1.5 bg-transparent border-0 cursor-pointer shrink-0">
                    <span className="w-px h-3 bg-silver/18" aria-hidden="true" /><span className={cn('font-mono font-bold text-[10px] leading-none', focalOpen ? 'text-amber' : 'text-silver/78')}>{focalOpen ? '‹' : '›'}</span>
                  </button>
                </div>
              )}

              {(!focalOpen || st.isFrontCamera) && (
                <div className="flex items-center gap-[4px] shrink-0">
                  <button type="button" onClick={act.cycleFramingGuide} title={t('a11y.toggleGuides')} aria-label={`Framing Guide: ${guideLabel}`} className={cn('guide-btn h-[30px] w-[34px] rounded-[10px] border flex flex-col items-center justify-center gap-[1.5px] p-0 shrink-0 cursor-pointer transition-colors active:scale-95', st.framingGuide !== 'clean' ? 'bg-amber/16 border-amber/68 text-amber' : 'bg-obsidian/84 border-silver/22 text-silver/82')}>
                    <GuideIcon className="w-2.5 h-2.5" aria-hidden="true" /><span className="font-mono font-bold text-[6px] leading-none">{guideLabel}</span>
                  </button>
                  <button type="button" onClick={act.cycleAspect} title={t('a11y.cycleAspect')} className={cn('h-[30px] px-[8px] rounded-full inline-flex items-center justify-center gap-1 font-mono font-extrabold text-[9px] leading-none shrink-0 cursor-pointer border active:scale-95', st.aspect !== '4:3' ? 'bg-amber/20 border-amber/60 text-amber' : 'bg-obsidian/84 border-silver/22 text-silver/92')}>
                    <RectangleHorizontal className="w-2.5 h-2.5" aria-hidden="true" /><span>{ASPECT_MAP[st.aspect].label}</span>
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {!isFree ? (
                <m.fieldset key="pro-row" className="border-0 m-0 p-0 flex items-center gap-1" aria-label={t('a11y.cameraFnTiles')} {...ROW_MOTION}>
                  {flashControl}
                  {OCULAR_HUD_SPEC.proFunctionButtons.map((btn) => {
                    const [val, active, fn] = shortcuts[btn.id]
                    return (
                      <button key={btn.slot} type="button" onClick={() => !isLocked && fn()} className={cn(FN_BASE, active ? FN_ON : 'bg-obsidian/74 border-silver/18')}>
                        <span className="inline-flex items-center gap-0.5 font-mono font-bold text-[6.8px] leading-none text-silver/68 whitespace-nowrap"><span>{btn.slot} {btn.label}</span>{isLocked && <Lock className="w-1.5 h-1.5" aria-hidden="true" />}</span>
                        <span className={cn('font-mono font-extrabold text-[8.8px] leading-none whitespace-nowrap', active ? 'text-amber' : 'text-silver')}>{val}</span>
                      </button>
                    )
                  })}
                  <button type="button" onClick={() => act.toggleMenu('q')} aria-pressed={qOpen} aria-label={t('a11y.openQMenu')} className={cn('q-tile w-[34px] h-[38px] rounded-[10px] flex items-center justify-center font-mono font-extrabold text-[13px] leading-none text-amber shrink-0 p-0 cursor-pointer border active:scale-95', qOpen ? 'bg-amber/24 border-amber' : 'bg-obsidian/74 border-silver/22')}>Q</button>
                </m.fieldset>
              ) : (
                <m.fieldset key="free-row" className="simple-row border-0 m-0 p-0 flex items-center justify-center gap-1.5" aria-label={t('a11y.cameraSimpleControls')} {...ROW_MOTION}>
                  {flashControl}
                  <button type="button" onClick={act.toggleFreeExposure} aria-pressed={st.freeExposureOpen} className={cn(SIMPLE_TILE, st.freeExposureOpen || isManualExp ? PILL_ON : PILL_OFF)}>
                    <span className="text-amber font-bold" aria-hidden="true">±</span><span>{t('phone.exposure')}</span>
                    {isManualExp && <span className="px-1 py-[1px] rounded-[4px] bg-amber/22 text-amber font-mono font-extrabold text-[7px] leading-none">M</span>}
                  </button>
                  <button type="button" aria-pressed={qOpen} onClick={() => act.toggleMenu('q')} className={cn(SIMPLE_TILE, qOpen ? PILL_ON : PILL_OFF)}>
                    <span className="text-amber font-mono font-extrabold text-[10px] leading-none" aria-hidden="true">Q</span><span>{t('phone.film')}</span>
                  </button>
                </m.fieldset>
              )}
            </AnimatePresence>
          </>
        )}

        <AnimatePresence initial={false}>
          {showExposure && (
            <m.div key="exposure-capsule" className="exposure-capsule grid grid-cols-4 gap-[3px] p-1 rounded-[14px] bg-obsidian/84 border border-silver/20" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={SPRING_SHEET}>
              {exposureCells.map(([id, key, val, manual]) => {
                const sel = activeControl === id
                return (
                  <button key={id} type="button" aria-expanded={sel} onClick={() => act.toggleExposureControl(id)} className={cn('flex flex-col items-center justify-center gap-0.5 px-0.5 py-1 rounded-[10px] border cursor-pointer transition-colors', sel ? 'bg-amber/22 border-amber' : manual ? 'bg-amber/14 border-transparent' : 'bg-transparent border-transparent hover:bg-silver/6')}>
                    <span className={cn('font-mono font-bold text-[7px] leading-none tracking-[0.04em] whitespace-nowrap', sel ? 'text-amber' : 'text-silver/58')}>{key}</span>
                    <span className={cn('font-mono font-extrabold text-[9px] leading-none tabular-nums whitespace-nowrap', sel || manual ? 'text-amber' : 'text-silver')}>{val}</span>
                  </button>
                )
              })}
            </m.div>
          )}
        </AnimatePresence>

        <ShutterDeck />
      </m.div>
    </m.div>
  )
}
