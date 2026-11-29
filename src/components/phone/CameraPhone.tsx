import { lazy, memo, Suspense } from 'react'
import { BatteryFull, CheckCircle2, ChevronDown, Settings, Signal, Wifi } from 'lucide-react'
import { AnimatePresence, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { Toggle } from 'radix-ui'
import { useShallow } from 'zustand/react/shallow'
import { selectPhoneRecipe, selectPhoto, selectRawCompare, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { SPRING_DETENT, SPRING_SHEET } from '../../lib/motion'
import { PortraitDeck } from './PortraitDeck'
import { PhotoPicture, TintOverlays } from './shared'
import { ViewfinderCanvas } from './ViewfinderCanvas'

const PhoneMenuOverlay = lazy(() => import('./PhoneOverlays').then((mod) => ({ default: mod.PhoneMenuOverlay })))

interface Props { progress?: MotionValue<number>; isGiantMode?: boolean; compact?: boolean; className?: string }

const HW_BTNS = [
  '-left-[3px] top-[92px] h-5 bg-[linear-gradient(180deg,#484c58,#262930)]',
  '-left-[3px] top-[126px] h-9 bg-[linear-gradient(180deg,#484c58,#262930)]',
  '-left-[3px] top-[172px] h-9 bg-[linear-gradient(180deg,#484c58,#262930)]',
  '-right-[3px] top-[138px] h-14 bg-[linear-gradient(180deg,#484c58,#262930)]',
  '-right-[2.5px] bottom-[172px] h-11 bg-[linear-gradient(180deg,#2e323c,#1a1c22)]',
] as const

function DynamicIsland() {
  const status = useCameraStore((s) => s.dynamicIslandStatus)
  return (
    <div className="absolute inset-x-0 top-2.5 flex justify-center pointer-events-none z-32" aria-hidden="true">
      <m.div
        animate={status ? { width: 186, height: 32, borderRadius: 16 } : { width: 70, height: 15, borderRadius: 9999 }}
        transition={SPRING_DETENT}
        className={cn('phone-island bg-[#050507] border flex items-center overflow-hidden', status ? 'px-2.5 border-white/14 shadow-[0_6px_18px_rgba(0,0,0,.65)] justify-center' : 'border-silver/9 justify-end pr-[5px]')}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status ? (
            <m.div key="toast" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }} className="flex items-center gap-1 font-mono leading-none">
              <CheckCircle2 className="w-2.5 h-2.5 text-amber shrink-0" />
              <span className="px-1 py-[1.5px] rounded-full bg-amber text-obsidian font-black text-[6.8px]">{status.badge}</span>
              <span className="font-bold text-[7px] text-white whitespace-nowrap truncate">{status.title}</span>
            </m.div>
          ) : (
            <m.span key="lens" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="w-[5px] h-[5px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3c5678,#0c1018_72%)]" />
          )}
        </AnimatePresence>
      </m.div>
    </div>
  )
}

function GiantOverlay({ opacity, visibility, active }: { opacity: MotionValue<number>; visibility: MotionValue<'visible' | 'hidden'>; active: boolean }) {
  const { photo, phoneRecipe, opticalFilter } = useCameraStore(useShallow((s) => ({ photo: selectPhoto(s), phoneRecipe: selectPhoneRecipe(s), opticalFilter: s.opticalFilter })))
  return (
    <m.div className="absolute inset-0 z-24 pointer-events-none bg-[#050608] overflow-hidden" style={{ opacity, visibility }} aria-hidden="true">
      <div className="relative w-full h-[188px]">
        <PhotoPicture photo={photo} className="absolute inset-0 w-full h-full object-cover block" style={active ? { filter: opticalFilter } : undefined} />
        <TintOverlays recipe={phoneRecipe} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,12,14,.46)_0%,rgba(11,12,14,0)_24%,rgba(11,12,14,0)_64%,rgba(5,6,8,.84)_94%,#050608_100%)]" />
        <div className="absolute inset-x-3 top-8 bottom-[26px]">
          <span className="absolute top-0 left-0 w-[5px] h-[5px] border-t-[0.45px] border-l-[0.45px] border-silver/52" />
          <span className="absolute top-0 right-0 w-[5px] h-[5px] border-t-[0.45px] border-r-[0.45px] border-silver/52" />
        </div>
        <div className="absolute left-1/2 top-[144px] -translate-x-1/2 inline-flex items-center gap-[3px] px-1.5 py-[2.5px] rounded-full bg-deep/84 border-[0.5px] border-amber/68 text-silver font-mono font-bold text-[4.2px] leading-none tracking-[0.08em] uppercase whitespace-nowrap">
          <span className="w-[2.2px] h-[2.2px] rounded-full bg-amber" /><span>{photo.name} · {phoneRecipe.slotCode}</span>
        </div>
      </div>
    </m.div>
  )
}

function TopHud({ opacity, disablePointer }: { opacity?: MotionValue<number>; disablePointer: boolean }) {
  const { t } = useI18n()
  const { phoneRecipe, showRawBadge, rawCompare, settingsOpen } = useCameraStore(useShallow((s) => {
    const raw = selectRawCompare(s)
    return { phoneRecipe: selectPhoneRecipe(s), showRawBadge: s.hudLayout === 'pro' || raw, rawCompare: raw, settingsOpen: s.overlay?.kind === 'menu' && s.overlay.menu === 'settings' }
  }))
  const { toggleMenu, toggleRawCompare } = useCameraStore.getState()

  return (
    <m.div className="relative z-25 h-8 px-2.5 flex items-center justify-between gap-1.5" style={{ opacity, pointerEvents: disablePointer ? 'none' : undefined }}>
      <button type="button" onClick={() => toggleMenu('recipe')} aria-label={`Active recipe: ${phoneRecipe.name}, ${phoneRecipe.slotCode}`} className="inline-flex items-center gap-1 h-6 max-w-[162px] px-2 rounded-full bg-obsidian/68 border border-silver/20 cursor-pointer transition-colors hover:border-amber/55 active:scale-95">
        <span className="font-mono font-extrabold text-[8.5px] leading-none text-amber shrink-0">{phoneRecipe.slotCode}</span>
        <span className="text-[8.5px] leading-none text-silver/60 shrink-0" aria-hidden="true">·</span>
        <span className="font-body font-bold text-[8.5px] leading-none tracking-[0.02em] text-silver/94 uppercase truncate">{phoneRecipe.name}</span>
        <ChevronDown className="w-2.5 h-2.5 text-silver/75 shrink-0" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-1.5 shrink-0">
        {showRawBadge && (
          <Toggle.Root pressed={rawCompare} onPressedChange={toggleRawCompare} title={t('a11y.toggleRawCompare')} className="sensor-badge inline-flex items-center gap-1 h-6 px-2 rounded-full bg-obsidian/68 border border-silver/20 font-mono font-extrabold text-[8.5px] leading-none tracking-[0.05em] text-silver/92 cursor-pointer transition-colors data-[state=on]:border-amber/72 data-[state=on]:bg-amber/20 data-[state=on]:text-amber">
            <span className={cn('w-[4.5px] h-[4.5px] rounded-full', rawCompare ? 'bg-amber' : 'bg-emerald')} />
            <span>{rawCompare ? t('phone.split') : 'RAW'}</span>
          </Toggle.Root>
        )}
        <button type="button" onClick={() => toggleMenu('settings')} aria-label="Camera Settings" aria-pressed={settingsOpen} className={cn('w-7 h-7 rounded-full bg-obsidian/66 border flex items-center justify-center p-0 cursor-pointer transition-colors active:scale-95', settingsOpen ? 'border-amber text-amber' : 'border-silver/20 text-silver/90')}>
          <Settings className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </m.div>
  )
}

export const CameraPhone = memo(function CameraPhone({ progress, isGiantMode, compact, className }: Props) {
  const { t } = useI18n()
  const { activeMenu, screenFlash } = useCameraStore(useShallow((s) => ({ activeMenu: s.overlay?.kind === 'menu' ? s.overlay.menu : null, screenFlash: s.activeFlash === 'screen' })))
  const closeMenu = () => useCameraStore.getState().setOverlay(null)

  const fallbackMv = useMotionValue(2)
  const src = progress ?? fallbackMv
  const chromeOpacity = useTransform(src, [1.15, 1.85], [0, 1])
  const giantOpacity = useTransform(src, [1.15, 1.75], [1, 0])
  const giantVis = useTransform(() => (giantOpacity.get() > 0.005 ? ('visible' as const) : ('hidden' as const)))
  const syncedChrome = progress ? chromeOpacity : undefined

  return (
    <section
      aria-label={t('a11y.phoneSimulator')}
      className={cn('phone-shell relative w-[min(100%,308px)] aspect-[78/163.4] mx-auto rounded-[46px] p-[7px] bg-[linear-gradient(155deg,#353842_0%,#1d1f25_36%,#111215_72%,#262930_100%)] border border-silver/20 shadow-[0_24px_56px_rgba(0,0,0,.62),0_6px_18px_rgba(0,0,0,.42),inset_0_1px_0_rgba(243,241,236,.18)]', compact && 'phone-static-compact', className)}
    >
      {HW_BTNS.map((cls) => <span key={cls} className={cn('absolute w-[3px] rounded-[2px] pointer-events-none', cls)} aria-hidden="true" />)}
      <div className="phone-screen relative w-full h-full rounded-[39px] overflow-hidden [contain:layout_paint] bg-[#050608] text-silver font-body border border-black/70 select-none">
        <div className="relative z-32 h-[34px] pt-2 px-[18px] flex items-center justify-between pointer-events-none" aria-hidden="true">
          <m.span className="font-ios font-semibold text-[10.5px] leading-none text-silver tracking-[-0.01em]" style={{ opacity: syncedChrome }}>9:41</m.span>
          <m.div className="flex items-center gap-1 text-silver" style={{ opacity: syncedChrome }}><Signal className="w-2.5 h-2.5" /><Wifi className="w-2.5 h-2.5" /><BatteryFull className="w-3.5 h-3.5" /></m.div>
        </div>

        <DynamicIsland />
        {progress && <GiantOverlay opacity={giantOpacity} visibility={giantVis} active={Boolean(isGiantMode)} />}

        <div className="relative w-full h-[calc(100%-34px)] overflow-hidden">
          <m.div className="relative w-full h-full" animate={activeMenu === 'recipe' ? { x: 24, scale: 0.94 } : { x: 0, scale: 1 }} transition={SPRING_SHEET}>
            <TopHud opacity={syncedChrome} disablePointer={Boolean(isGiantMode)} />
            <div className="relative mt-0.5 w-full"><ViewfinderCanvas /></div>
            <PortraitDeck chromeOpacity={syncedChrome} disablePointer={Boolean(isGiantMode)} />
          </m.div>
        </div>

        <Suspense fallback={null}>
          <AnimatePresence>{activeMenu && <PhoneMenuOverlay key={activeMenu} menu={activeMenu} onClose={closeMenu} />}</AnimatePresence>
        </Suspense>

        <m.div className="absolute inset-0 bg-[#fff5e6] pointer-events-none z-38" initial={false} animate={{ opacity: screenFlash ? 0.94 : 0 }} transition={{ duration: 0.08 }} aria-hidden="true" />
        <div className="absolute bottom-[5px] left-1/2 -translate-x-1/2 w-[34%] h-1 rounded-full bg-silver/78 z-40 pointer-events-none" aria-hidden="true" />
      </div>
    </section>
  )
})
