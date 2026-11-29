import { useRef, type PointerEvent } from 'react'
import { ChevronsLeftRight, Sun } from 'lucide-react'
import { AnimatePresence, useMotionTemplate, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useShallow } from 'zustand/react/shallow'
import { LENS_SCALE, Q_GRAIN_OPACITY, RAW_FILTER, type AspectId } from '../../data/recipes'
import { rawSplitMv, selectPhoneRecipe, selectPhoto, selectRawCompare, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { EASE_OUT, SPRING_DETENT, SPRING_LENS, SPRING_SHEET } from '../../lib/motion'
import { GLASS, PhotoPicture, TintOverlays } from './shared'

interface Props { compact?: boolean; showRawCompare?: boolean; className?: string }

// [portraitY, portraitX, compactY, compactX]
const MATTE: Record<AspectId, readonly [number, number, number, number]> = {
  '4:3': [0, 0, 0, 0], '1:1': [0.25, 0, 0, 0.25], '3:2': [0.5, 0, 0.111, 0], '16:9': [0.578, 0, 0.25, 0], xpan: [0.723, 0, 0.508, 0],
}
const MATTES = [
  ['y', 'scaleY', 'inset-x-0 top-0 h-1/2 origin-top'], ['y', 'scaleY', 'inset-x-0 bottom-0 h-1/2 origin-bottom'],
  ['x', 'scaleX', 'inset-y-0 left-0 w-1/2 origin-left'], ['x', 'scaleX', 'inset-y-0 right-0 w-1/2 origin-right'],
] as const
const RF_CORNERS = [
  [1, 1, 'top-3 left-3 border-t-[1.2px] border-l-[1.2px]'], [1, -1, 'top-3 right-3 border-t-[1.2px] border-r-[1.2px]'],
  [-1, 1, 'bottom-3 left-3 border-b-[1.2px] border-l-[1.2px]'], [-1, -1, 'bottom-3 right-3 border-b-[1.2px] border-r-[1.2px]'],
] as const
const AF_CORNERS = [
  'top-0 left-0 border-t-[1.4px] border-l-[1.4px]', 'top-0 right-0 border-t-[1.4px] border-r-[1.4px]',
  'bottom-0 left-0 border-b-[1.4px] border-l-[1.4px]', 'bottom-0 right-0 border-b-[1.4px] border-r-[1.4px]',
] as const
const IMG_CLS = 'vf__img absolute inset-0 w-full h-full object-cover block select-none [-webkit-user-drag:none]'

function RawWipeOverlay({ scaleX, scale }: { scaleX: number; scale: number }) {
  const { t } = useI18n()
  const { photo, phoneRecipe, rawSplit } = useCameraStore(useShallow((s) => ({ photo: selectPhoto(s), phoneRecipe: selectPhoneRecipe(s), rawSplit: s.rawSplit })))
  const { setRawSplitLive, setRawSplit } = useCameraStore.getState()
  const rectRef = useRef<DOMRect | null>(null)
  const rightInset = useTransform(rawSplitMv, [0, 100], [100, 0])
  const clipPath = useMotionTemplate`inset(0 ${rightInset}% 0 0)`
  const dividerX = useMotionTemplate`${rawSplitMv}%`
  const dragTo = (e: PointerEvent<HTMLInputElement>) => { const r = rectRef.current; if (r && r.width > 0) setRawSplitLive(((e.clientX - r.left) / r.width) * 100) }
  const endDrag = () => { if (!rectRef.current) return; rectRef.current = null; setRawSplit(rawSplitMv.get()) }

  return (
    <>
      <m.div className="absolute inset-0 pointer-events-none z-4" style={{ clipPath }} aria-hidden="true">
        <m.div className="absolute inset-0" style={{ transformOrigin: photo.objectPosition }} animate={{ scaleX, scaleY: scale }} transition={SPRING_LENS}>
          <PhotoPicture photo={photo} className={IMG_CLS} style={{ filter: RAW_FILTER }} />
        </m.div>
      </m.div>
      <m.div className="absolute inset-0 pointer-events-none z-7" style={{ x: dividerX }} aria-hidden="true">
        <div className="vf__split-line absolute inset-y-0 left-0 w-[1.5px] -ml-[0.75px] bg-amber shadow-[0_0_10px_rgba(11,12,14,.7)]">
          <span className="absolute left-1/2 top-[46%] w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-deep border-2 border-amber shadow-[0_2px_10px_rgba(0,0,0,.6)] flex items-center justify-center text-silver"><ChevronsLeftRight className="w-3 h-3" /></span>
        </div>
      </m.div>
      <div className="absolute top-2 inset-x-2 flex justify-between pointer-events-none z-10" aria-hidden="true">
        <span className="px-[7px] py-[3px] rounded-full bg-deep/86 border border-silver/24 font-mono font-bold text-[8.5px] leading-none tracking-[0.08em] text-silver">RAW DNG</span>
        <span className="px-[7px] py-[3px] rounded-full bg-deep/86 border border-amber/58 font-mono font-bold text-[8.5px] leading-none tracking-[0.08em] text-amber">{phoneRecipe.slotCode}</span>
      </div>
      <input
        type="range" min={8} max={92} step={1} value={rawSplit} aria-label={t('a11y.compareRawWithRecipe', { name: phoneRecipe.name })}
        onChange={(e) => setRawSplit(Number(e.target.value))}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); rectRef.current = e.currentTarget.getBoundingClientRect(); dragTo(e) }}
        onPointerMove={(e) => rectRef.current && dragTo(e)} onPointerUp={endDrag} onPointerCancel={endDrag}
        className="absolute inset-0 z-8 w-full h-full m-0 opacity-0 cursor-ew-resize touch-none"
      />
    </>
  )
}

export function ViewfinderCanvas({ compact = false, showRawCompare, className }: Props) {
  const { t } = useI18n()
  const st = useCameraStore(useShallow((s) => ({
    photo: selectPhoto(s), phoneRecipe: selectPhoneRecipe(s), opticalFilter: s.opticalFilter, lens: s.lens, ev: s.ev, dr: s.dr,
    aspect: s.aspect, qGrain: s.qGrain, halationLevel: s.halationLevel, framingGuide: s.framingGuide, isFrontCamera: s.isFrontCamera,
    storeRawCompare: selectRawCompare(s), shutterFlash: s.activeFlash === 'shutter', lookBanner: s.lookBanner, focusKey: s.focusKey, focusPoint: s.focusPoint,
  })))
  const setFocusPoint = useCameraStore.getState().setFocusPoint
  const rawCompare = showRawCompare ?? st.storeRawCompare
  const grainOpacity = Q_GRAIN_OPACITY[st.qGrain] ?? 0
  const showHalation = st.halationLevel !== 'off' && !st.phoneRecipe.isMonochrome
  const [py, px, cy, cx] = MATTE[st.aspect]
  const matte = compact ? { y: cy, x: cx } : { y: py, x: px }
  const mirrored = st.isFrontCamera && !compact
  const scale = mirrored ? 1 : LENS_SCALE[st.lens]
  const scaleX = mirrored ? -1 : scale

  return (
    <div className={cn('relative w-full overflow-hidden bg-obsidian [contain:layout_paint]', compact ? 'aspect-[4/3] rounded-2xl border border-hair-strong shadow-[0_16px_40px_rgba(0,0,0,.45)]' : 'aspect-[3/4] border-y border-silver/34', className)}>
      <m.div className="absolute inset-0" style={{ transformOrigin: st.photo.objectPosition }} animate={{ scaleX, scaleY: scale }} transition={SPRING_LENS} aria-hidden="true">
        <AnimatePresence mode="sync" initial={false}>
          <m.div key={st.photo.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24, ease: EASE_OUT }}>
            <PhotoPicture photo={st.photo} className={IMG_CLS} style={{ filter: st.opticalFilter }} />
          </m.div>
        </AnimatePresence>
        <m.div className="absolute inset-0 pointer-events-none mix-blend-screen" initial={false} animate={{ opacity: showHalation ? (st.halationLevel === 'strong' ? 0.52 : 0.3) : 0 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
          {showHalation && <PhotoPicture photo={st.photo} sizes="160px" className={cn(IMG_CLS, '[filter:brightness(.44)_contrast(3.4)_sepia(1)_hue-rotate(-36deg)_saturate(5.2)_blur(4px)]')} />}
        </m.div>
      </m.div>

      <TintOverlays recipe={st.phoneRecipe} />
      {grainOpacity > 0 && <div className="absolute inset-0 pointer-events-none mix-blend-overlay transition-opacity duration-200 ease-ocular motion-reduce:transition-none bg-grain" style={{ opacity: grainOpacity }} aria-hidden="true" />}

      {!compact && !rawCompare && (
        <button type="button" aria-label={t('a11y.interactiveViewfinder')} className="absolute inset-0 z-3 bg-transparent border-0 p-0 cursor-crosshair" onClick={(e) => {
          if (e.detail === 0) return setFocusPoint({ x: 50, y: 50, locked: true })
          const r = e.currentTarget.getBoundingClientRect()
          setFocusPoint({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, locked: true })
        }} />
      )}
      {rawCompare && <RawWipeOverlay scaleX={scaleX} scale={scale} />}

      {st.framingGuide === 'ruleOfThirds' && (
        <m.div className="absolute inset-0 pointer-events-none z-5" animate={{ clipPath: `inset(${matte.y * 50}% ${matte.x * 50}%)` }} transition={SPRING_LENS} aria-hidden="true">
          <span className="absolute inset-y-0 left-1/3 w-[0.75px] bg-white/28" /><span className="absolute inset-y-0 left-2/3 w-[0.75px] bg-white/28" />
          <span className="absolute inset-x-0 top-1/3 h-[0.75px] bg-white/28" /><span className="absolute inset-x-0 top-2/3 h-[0.75px] bg-white/28" />
        </m.div>
      )}
      {st.framingGuide === 'rangefinder' && RF_CORNERS.map(([ys, xs, cls]) => (
        <m.div key={cls} className="absolute inset-0 pointer-events-none z-5" animate={{ y: `${ys * matte.y * 50}%`, x: `${xs * matte.x * 50}%` }} transition={SPRING_LENS} aria-hidden="true"><span className={cn('absolute w-3 h-3 border-white/40', cls)} /></m.div>
      ))}

      {!rawCompare && (
        <>
          {st.framingGuide !== 'clean' && (
            <div className="vf__horizon absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[118px] h-2.5 flex items-center justify-between pointer-events-none z-5" aria-hidden="true">
              <span className="flex items-center gap-[3px]"><i className="block w-[30px] h-[1.5px] bg-[#34c759]/85" /><i className="block w-[2.5px] h-[2.5px] rounded-full bg-[#34c759]" /></span>
              <i className="block w-[4.5px] h-[4.5px] rounded-full bg-[#34c759] shadow-[0_0_0_2.5px_rgba(52,199,89,.35)]" />
              <span className="flex items-center gap-[3px]"><i className="block w-[2.5px] h-[2.5px] rounded-full bg-[#34c759]" /><i className="block w-[30px] h-[1.5px] bg-[#34c759]/85" /></span>
            </div>
          )}
          <m.div key={st.focusKey} className="vf__af absolute w-10 h-10 -mt-5 -ml-5 pointer-events-none z-6" style={{ left: `${st.focusPoint.x}%`, top: `${st.focusPoint.y}%` }} initial={{ scale: 1.15, opacity: 0.35 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING_DETENT} aria-hidden="true">
            {AF_CORNERS.map((cls) => <span key={cls} className={cn('absolute w-[6px] h-[6px]', cls, st.focusPoint.locked ? 'border-amber' : 'border-[#ffd60a]/55')} />)}
            <span className={cn('absolute left-1/2 top-1/2 w-[3px] h-[3px] -mt-[1.5px] -ml-[1.5px] rounded-full', st.focusPoint.locked ? 'bg-amber' : 'bg-[#ffd60a]/60')} />
            {st.focusPoint.locked && !compact && (
              <div className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center" style={{ left: `calc(50% + ${st.focusPoint.x > 74 ? -28 : 28}px)` }}>
                <span className="block w-[1.5px] h-8 rounded-full bg-amber/45" />
                <m.span className="absolute w-3 h-3 rounded-full bg-black/55 text-amber flex items-center justify-center" animate={{ y: -(Math.min(3, Math.max(-3, st.ev)) / 3) * 14 }} transition={SPRING_DETENT}><Sun className="w-2 h-2" /></m.span>
              </div>
            )}
          </m.div>
        </>
      )}

      {MATTES.map(([axis, prop, pos]) => <m.div key={pos} className={cn('absolute bg-black pointer-events-none z-9', pos)} animate={{ [prop]: matte[axis] }} transition={SPRING_LENS} aria-hidden="true" />)}
      {st.aspect !== '4:3' && (
        [
          ['border-t', { y: `${matte.y * 50}%`, scaleX: 1 - matte.x }], ['border-b', { y: `${-matte.y * 50}%`, scaleX: 1 - matte.x }],
          ['border-l', { x: `${matte.x * 50}%`, scaleY: 1 - matte.y }], ['border-r', { x: `${-matte.x * 50}%`, scaleY: 1 - matte.y }],
        ] as const
      ).map(([cls, anim]) => <m.div key={cls} className={cn('absolute inset-0 border-white/55 pointer-events-none z-10', cls)} animate={anim} transition={SPRING_LENS} aria-hidden="true" />)}

      {st.aspect === 'xpan' && <span className={cn('absolute z-10 pointer-events-none', compact ? 'top-2 right-2.5 px-[7px] py-[3px] rounded-full bg-deep/85 border border-amber/50 text-amber font-mono font-bold text-[8.5px] leading-none' : 'left-1/2 top-[calc(50%-62px)] -translate-x-1/2 font-body font-bold text-[10px] leading-none text-silver [text-shadow:0_1px_4px_rgba(0,0,0,.75)]')} aria-hidden="true">65:24 · {st.lens}mm</span>}

      <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center" aria-hidden="true">
        <AnimatePresence>
          {!compact && !rawCompare && st.lookBanner && (
            <m.div key={`${st.lookBanner.slotCode}-${st.lookBanner.name}`} className={cn('max-w-[82%] px-3 py-2 rounded-[14px] border border-silver/20 shadow-[0_10px_28px_rgba(0,0,0,.55)] flex flex-col items-center gap-0.5 text-center', GLASS)} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={SPRING_SHEET}>
              <div className="inline-flex items-center gap-1 max-w-full">
                <span className="font-mono font-extrabold text-[9.5px] leading-none text-amber shrink-0">{st.lookBanner.slotCode}</span>
                <span className="font-mono font-bold text-[9.5px] leading-none text-silver/55 shrink-0">·</span>
                <span className="font-display text-[11.5px] leading-none text-silver uppercase truncate">{st.lookBanner.name}</span>
              </div>
              <span className="font-body text-[8px] leading-[1.2] text-silver/78 truncate max-w-full">{st.lookBanner.subtitle}</span>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <m.div className="absolute inset-0 bg-[#050608] pointer-events-none z-11" initial={false} animate={{ opacity: st.shutterFlash ? 0.92 : 0 }} transition={{ duration: 0.08 }} aria-hidden="true" />
      <span className="sr-only">{t('a11y.viewfinderSr', { alt: st.photo.alt, name: st.phoneRecipe.name, code: st.phoneRecipe.slotCode, lens: st.lens, dr: st.dr, aspect: st.aspect === 'xpan' ? `65:24 ${t('phone.panoramic')}` : st.aspect })}</span>
    </div>
  )
}
