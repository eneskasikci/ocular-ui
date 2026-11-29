import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Check, Lock, RotateCcw, X } from 'lucide-react'
import type { TargetAndTransition } from 'motion/react'
import * as m from 'motion/react-m'
import { Dialog, Tabs, ToggleGroup } from 'radix-ui'
import { useShallow } from 'zustand/react/shallow'
import {
  ALL_STOCK_RECIPES, CURATED_PHONE_RECIPES, formatEv, formatSigned, Q_GRAIN_CODE, TONE_BOUNDS, WB_MODE_MAP,
  type IsoStop, type PhoneRecipe, type PhoneRecipeId, type QParamId, type ShutterStop, type ToneKey, type WbModeId,
} from '../../data/recipes'
import { OCULAR_HUD_SPEC } from '../../generated/ocularSpec'
import {
  selectHasResettable, selectPhoneRecipe, selectPinnedDialIds, useCameraStore,
  type ActiveExposureControl, type HudLayout, type PhoneMenu,
} from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { SPRING_SHEET } from '../../lib/motion'
import { RangeSlider } from '../panels/controls'
import { GLASS } from './shared'

const EV_STOPS = Array.from({ length: 19 }, (_, idx) => { const val = Math.round((-3 + idx / 3) * 10) / 10; return { val, label: formatEv(val) } })
const EV_LABEL_MAP = Object.fromEntries(EV_STOPS.map((e) => [e.label, e.val])) as Record<string, number>
const TONE_MAP: Record<'highlightTone' | 'shadowTone' | 'color' | 'sharpness' | 'noiseReduction' | 'clarity', { title: string; key: ToneKey }> = {
  highlightTone: { title: 'Highlight Tone', key: 'highlightTone' }, shadowTone: { title: 'Shadow Tone', key: 'shadowTone' },
  color: { title: 'Color Saturation', key: 'colorSat' }, sharpness: { title: 'Sharpness', key: 'sharpness' },
  noiseReduction: { title: 'Noise Reduction', key: 'noiseReduction' }, clarity: { title: 'Clarity', key: 'clarity' },
}
const DRAWER_CLS = 'p-2 rounded-[10px] bg-obsidian/88 border border-amber/42 flex flex-col gap-1.5'

function CloseBtn({ onClick, label, className }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cn('w-6 h-6 rounded-full bg-graphite border border-silver/20 text-silver flex items-center justify-center p-0 cursor-pointer active:scale-95', className)}>
      <X className="w-3 h-3" aria-hidden="true" />
    </button>
  )
}

function SliderField({ label, valueText, min, max, step, value, onChange, disabled, labelCls = 'text-silver/78' }: {
  label: string; valueText: string; min: number; max: number; step: number; value: number
  onChange: (v: number) => void; disabled?: boolean; labelCls?: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between font-mono text-[8px]">
        <span className={cn('font-bold uppercase', labelCls)}>{label}</span><b className="text-amber font-extrabold">{valueText}</b>
      </div>
      <RangeSlider min={min} max={max} step={step} value={value} onValueChange={(v) => !disabled && onChange(v)} ariaLabel={label} ariaValueText={valueText} compact className={disabled ? 'opacity-55 pointer-events-none' : undefined} />
    </div>
  )
}

function WbModeStrip({ value, disabled, onChange, wrap }: { value: WbModeId; disabled?: boolean; onChange: (v: WbModeId) => void; wrap?: boolean }) {
  return (
    <ToggleGroup.Root type="single" value={value} disabled={disabled} onValueChange={(v) => v && onChange(v as WbModeId)} data-deck-scroll={wrap ? undefined : ''} className={wrap ? 'flex flex-wrap gap-1' : 'flex gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}>
      {OCULAR_HUD_SPEC.wbModes.map((item) => (
        <ToggleGroup.Item key={item.id} value={item.id} className={cn('rounded-full shrink-0 border font-mono font-bold leading-none cursor-pointer disabled:opacity-55 bg-graphite/80 border-silver/16 text-silver/80 data-[state=on]:bg-amber/20 data-[state=on]:border-amber data-[state=on]:text-amber', wrap ? 'px-1.5 h-5 text-[7px]' : 'px-2 h-6 text-[7.5px]')}>
          {item.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

function PhoneDialog({ label, title, description, className, initial, animate, exit, onClose, onClick, children }: {
  label: string; title: string; description: string; className?: string
  initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition
  onClose: () => void; onClick?: () => void; children: ReactNode
}) {
  return (
    <Dialog.Root open onOpenChange={(next) => !next && onClose()} modal={false}>
      <Dialog.Content forceMount asChild onPointerDownOutside={(e) => e.preventDefault()} onFocusOutside={(e) => e.preventDefault()}>
        <m.div className={className} initial={initial} animate={animate} exit={exit} transition={SPRING_SHEET} aria-label={label} onClick={onClick}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">{description}</Dialog.Description>
          {children}
        </m.div>
      </Dialog.Content>
    </Dialog.Root>
  )
}

function StopLadder({ stops, current, resetLabel, isDefault, onReset, onSelect }: {
  stops: readonly string[]; current: string; resetLabel: string; isDefault: boolean; onReset: () => void; onSelect: (v: string) => void
}) {
  return (
    <div className={cn('w-full rounded-[12px] border border-silver/20 p-1 flex flex-col gap-1 shadow-[0_10px_24px_rgba(0,0,0,.55)]', GLASS)}>
      <button type="button" onClick={onReset} className={cn('w-full h-6 rounded-[7px] bg-obsidian/85 font-mono font-extrabold text-[8px] leading-none cursor-pointer border', isDefault ? 'border-amber/85 bg-amber/18 text-amber' : 'border-silver/18 text-silver/85')}>{resetLabel}</button>
      <ToggleGroup.Root type="single" value={current} onValueChange={(v) => v && onSelect(v)} data-deck-scroll="" className="max-h-[108px] overflow-y-auto flex flex-col gap-0.5 pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stops.map((stop) => {
          const on = stop === current
          return (
            <ToggleGroup.Item key={stop} value={stop} className={cn('w-full h-[21px] shrink-0 px-1 rounded-[6px] flex items-center justify-between font-mono leading-none cursor-pointer border transition-colors', on ? 'bg-amber/16 border-amber/65 text-amber font-black text-[9px]' : 'bg-transparent border-transparent text-silver/74 font-bold text-[8px] hover:bg-silver/8')}>
              <span className={cn('h-px', on ? 'bg-amber w-1.5' : 'bg-silver/30 w-1')} /><span>{stop}</span><span className={cn('h-px', on ? 'bg-amber w-1.5' : 'bg-silver/30 w-1')} />
            </ToggleGroup.Item>
          )
        })}
      </ToggleGroup.Root>
    </div>
  )
}

function WhiteBalanceConsole({ onClose }: { onClose: () => void }) {
  const { phoneRecipe, wbMode, wbKelvin, wbRed, wbBlue } = useCameraStore(useShallow((s) => ({
    phoneRecipe: selectPhoneRecipe(s), wbMode: s.wbMode, wbKelvin: s.wbKelvin, wbRed: s.wbRed, wbBlue: s.wbBlue,
  })))
  const { setWbMode, setWbKelvin, setWbShift, resetWhiteBalance } = useCameraStore.getState()
  const padRectRef = useRef<DOMRect | null>(null)
  const isLocked = !phoneRecipe.canModify
  const isCustom = wbMode !== 'auto' || wbRed !== 0 || wbBlue !== 0
  const summary = `${wbMode === 'kelvin' ? `${wbKelvin}K` : WB_MODE_MAP[wbMode].label} R${formatSigned(wbRed)} B${formatSigned(wbBlue)}`
  const applyShift = (cx: number, cy: number) => {
    const r = padRectRef.current
    if (r && !isLocked) setWbShift(Math.round(((cx - r.left) / r.width - 0.5) * 18), Math.round((0.5 - (cy - r.top) / r.height) * 18))
  }
  const onPadDown = (e: PointerEvent<HTMLButtonElement>) => { if (isLocked) return; e.currentTarget.setPointerCapture(e.pointerId); padRectRef.current = e.currentTarget.getBoundingClientRect(); applyShift(e.clientX, e.clientY) }
  const onPadKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (isLocked) return
    const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
    if (dx || dy) { e.preventDefault(); setWbShift(wbRed + dx, wbBlue + dy) }
  }

  return (
    <div className={cn('w-full p-2.5 rounded-[16px] border border-silver/22 shadow-[0_14px_32px_rgba(0,0,0,.6)] flex flex-col gap-2 text-silver', GLASS)}>
      <div className="flex items-center justify-between gap-1.5">
        <div className="min-w-0 flex items-center gap-1 font-mono text-[7.5px] leading-none">
          <span className="font-bold tracking-[0.06em] uppercase text-amber shrink-0">WB</span><span className="text-silver/35">•</span><span className="font-extrabold text-silver truncate">{summary}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isLocked ? <span className="px-1.5 py-0.5 rounded-full bg-amber/16 border border-amber/55 font-mono font-extrabold text-[7px] text-amber uppercase">READ-ONLY</span>
            : isCustom && <button type="button" onClick={resetWhiteBalance} className="px-1.5 py-0.5 rounded-full bg-amber/18 border border-amber/75 font-mono font-extrabold text-[7px] text-amber uppercase cursor-pointer">RESET</button>}
          <CloseBtn onClick={onClose} label="Close white balance console" className="w-5 h-5 bg-obsidian/80" />
        </div>
      </div>
      <WbModeStrip value={wbMode} disabled={isLocked} onChange={setWbMode} />
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <SliderField label="KELVIN" valueText={`${wbKelvin}K`} min={2500} max={10000} step={100} value={wbKelvin} onChange={setWbKelvin} disabled={isLocked} />
          <div className="flex items-center justify-between gap-1 font-mono text-[7.5px] text-silver/75"><span>R {formatSigned(wbRed)}</span><span>B {formatSigned(wbBlue)}</span></div>
        </div>
        <button
          type="button" disabled={isLocked} aria-label={`White balance shift pad, R ${wbRed}, B ${wbBlue}`}
          onPointerDown={onPadDown} onPointerMove={(e) => padRectRef.current && applyShift(e.clientX, e.clientY)} onPointerUp={() => { padRectRef.current = null }} onPointerCancel={() => { padRectRef.current = null }} onKeyDown={onPadKey}
          className="relative w-[72px] h-[72px] shrink-0 rounded-[10px] border border-silver/22 overflow-hidden cursor-crosshair touch-none disabled:opacity-55"
          style={{ background: 'radial-gradient(circle at 80% 50%, rgba(232,131,42,.24), transparent 55%), radial-gradient(circle at 20% 50%, rgba(56,160,180,.2), transparent 55%), radial-gradient(circle at 50% 18%, rgba(80,140,240,.22), transparent 55%), #0c0d10' }}
        >
          <span className="absolute inset-x-0 top-1/2 h-px bg-silver/18 pointer-events-none" aria-hidden="true" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-silver/18 pointer-events-none" aria-hidden="true" />
          <span className="absolute inset-0 pointer-events-none" style={{ transform: `translate3d(${((wbRed + 9) / 18) * 100}%, ${((9 - wbBlue) / 18) * 100}%, 0)` }} aria-hidden="true">
            <span className="absolute top-0 left-0 w-2.5 h-2.5 -ml-[5px] -mt-[5px] rounded-full bg-amber border border-obsidian shadow" />
          </span>
        </button>
      </div>
    </div>
  )
}

export function ExposurePopovers({ activeControl, onClose }: { activeControl: ActiveExposureControl; onClose: () => void }) {
  const { shutterSpeed, iso, ev } = useCameraStore(useShallow((s) => ({ shutterSpeed: s.shutterSpeed, iso: s.iso, ev: s.ev })))
  const { setShutterSpeed, setIso, setEv } = useCameraStore.getState()
  const ladders = {
    shutterSpeed: { stops: OCULAR_HUD_SPEC.shutterStops, current: shutterSpeed, resetLabel: 'AUTO', isDefault: shutterSpeed === 'AUTO', onReset: () => setShutterSpeed('AUTO'), onSelect: (v: string) => setShutterSpeed(v as ShutterStop) },
    iso: { stops: OCULAR_HUD_SPEC.isoStops, current: iso, resetLabel: 'AUTO', isDefault: iso === 'AUTO', onReset: () => setIso('AUTO'), onSelect: (v: string) => setIso(v as IsoStop) },
    ev: { stops: EV_STOPS.map((e) => e.label), current: formatEv(ev), resetLabel: '0.0', isDefault: Math.abs(ev) < 0.05, onReset: () => setEv(0), onSelect: (lbl: string) => lbl in EV_LABEL_MAP && setEv(EV_LABEL_MAP[lbl]) },
  } as const

  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={SPRING_SHEET}>
      {activeControl === 'whiteBalance' ? <WhiteBalanceConsole onClose={onClose} /> : (
        <div className="grid grid-cols-4 gap-[3px] px-1 items-end">
          {(['shutterSpeed', 'iso', 'ev'] as const).map((id) =>
            activeControl === id ? <StopLadder key={id} {...ladders[id]} /> : <button key={id} type="button" onClick={onClose} aria-label="Close exposure popover" className="h-[132px] bg-transparent border-0 p-0 cursor-default" />,
          )}
          <button type="button" onClick={onClose} aria-label="Close exposure popover" className="h-[132px] bg-transparent border-0 p-0 cursor-default" />
        </div>
      )}
    </m.div>
  )
}

function QuickMenuDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const [selectedParam, setSelectedParam] = useState<QParamId | null>(null)
  const st = useCameraStore(useShallow((s) => ({
    phoneRecipe: selectPhoneRecipe(s), hasResettable: selectHasResettable(s), hudLayout: s.hudLayout,
    dr: s.dr, colorChrome: s.colorChrome, qGrain: s.qGrain, wbMode: s.wbMode, wbKelvin: s.wbKelvin,
    wbRed: s.wbRed, wbBlue: s.wbBlue, highlightTone: s.highlightTone, shadowTone: s.shadowTone,
    colorSat: s.colorSat, sharpness: s.sharpness, noiseReduction: s.noiseReduction, clarity: s.clarity,
    halationLevel: s.halationLevel, monoFilter: s.monoFilter,
  })))
  const act = useCameraStore.getState()
  const isFree = st.hudLayout === 'free'
  const isLocked = !st.phoneRecipe.canModify
  const kindLabel = st.phoneRecipe.kind === 'curated' ? 'CURATED PRESET' : st.phoneRecipe.kind === 'camera' ? 'CAMERA' : 'STOCK'

  const cellDisplay: Record<QParamId, [string, boolean]> = {
    base: [st.phoneRecipe.slotCode, true], dynamicRange: [st.dr, st.dr !== 'AUTO'], colorChrome: [st.colorChrome, st.colorChrome !== 'OFF'],
    grain: [Q_GRAIN_CODE[st.qGrain], st.qGrain !== 'off'],
    whiteBalance: [st.wbMode === 'kelvin' ? `${st.wbKelvin}K` : st.wbMode === 'auto' ? 'AUTO' : WB_MODE_MAP[st.wbMode].label.slice(0, 4).toUpperCase(), st.wbMode !== 'auto'],
    wbShift: [`${formatSigned(st.wbRed)}/${formatSigned(st.wbBlue)}`, st.wbRed !== 0 || st.wbBlue !== 0],
    highlightTone: [formatSigned(st.highlightTone, 1), Math.abs(st.highlightTone) > 0.01], shadowTone: [formatSigned(st.shadowTone, 1), Math.abs(st.shadowTone) > 0.01],
    color: [formatSigned(st.colorSat), st.colorSat !== 0], sharpness: [formatSigned(st.sharpness), st.sharpness !== 0],
    noiseReduction: [formatSigned(st.noiseReduction), st.noiseReduction !== 0], clarity: [formatSigned(st.clarity), st.clarity !== 0],
  }

  const handleCellTap = (id: QParamId) => {
    if (isLocked) return
    if (id === 'dynamicRange') act.cycleHudDr()
    else if (id === 'colorChrome') act.cycleColorChrome()
    else if (id === 'grain') act.cycleQGrain()
    else setSelectedParam((prev) => (prev === id ? null : id))
  }

  const renderDrawer = () => {
    if (!selectedParam || isLocked) return null
    switch (selectedParam) {
      case 'base':
        return (
          <div className={DRAWER_CLS}>
            <span className="font-mono font-bold text-[7.5px] uppercase text-amber">FILM BASE</span>
            <ToggleGroup.Root type="single" value={st.phoneRecipe.stockId} onValueChange={(v) => v && act.selectPhoneRecipe(v as PhoneRecipeId)} className="grid grid-cols-4 gap-1">
              {ALL_STOCK_RECIPES.map((s) => (
                <ToggleGroup.Item key={s.id} value={s.id} className="h-6 px-1 rounded-[7px] bg-graphite border border-silver/16 font-mono font-extrabold text-[8px] text-silver flex items-center justify-center gap-0.5 cursor-pointer data-[state=on]:bg-amber/22 data-[state=on]:border-amber data-[state=on]:text-amber">
                  <span>{s.slotCode}</span>{isFree && s.tier === 'pro' && <Lock className="w-2 h-2 text-amber" aria-hidden="true" />}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>
        )
      case 'whiteBalance':
        return <div className={DRAWER_CLS}><WbModeStrip value={st.wbMode} onChange={act.setWbMode} wrap /><SliderField label="WHITE BALANCE" valueText={`${st.wbKelvin}K`} min={2500} max={10000} step={100} value={st.wbKelvin} onChange={act.setWbKelvin} labelCls="text-amber" /></div>
      case 'wbShift':
        return <div className={DRAWER_CLS}><SliderField label="RED SHIFT" valueText={formatSigned(st.wbRed)} min={-9} max={9} step={1} value={st.wbRed} onChange={(r) => act.setWbShift(r, st.wbBlue)} /><SliderField label="BLUE SHIFT" valueText={formatSigned(st.wbBlue)} min={-9} max={9} step={1} value={st.wbBlue} onChange={(b) => act.setWbShift(st.wbRed, b)} /></div>
      case 'highlightTone': case 'shadowTone': case 'color': case 'sharpness': case 'noiseReduction': case 'clarity': {
        const { title, key } = TONE_MAP[selectedParam]
        const { min, max, step } = TONE_BOUNDS[key]
        return <div className={DRAWER_CLS}><SliderField label={title} valueText={formatSigned(st[key])} min={min} max={max} step={step} value={st[key]} onChange={(v) => act.setRecipeParam(key, v)} /></div>
      }
      case 'dynamicRange': case 'colorChrome': case 'grain': return null
    }
  }

  return (
    <PhoneDialog label={t('a11y.qMenuLabel')} title={st.phoneRecipe.name} description={t('a11y.qMenuDescription')} onClose={onClose} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} className={cn('inphone-q absolute inset-x-2 bottom-3.5 z-35 p-2.5 rounded-[18px] border border-silver/24 shadow-[0_16px_36px_rgba(0,0,0,.64)] flex flex-col gap-2 text-silver', GLASS)}>
      <div className="w-7 h-[3px] rounded-full bg-silver/32 mx-auto" aria-hidden="true" />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block font-mono font-bold text-[7.5px] leading-none tracking-[0.08em] uppercase text-silver/68">Q-MENU · 12 PARAMETERS</span>
          <span className="block font-display font-bold text-[14px] leading-[1.15] text-silver mt-0.5 truncate">{st.phoneRecipe.name}</span>
          <span className="block font-mono font-bold text-[7.5px] leading-none tracking-[0.06em] uppercase text-silver/66 mt-0.5">{st.phoneRecipe.slotCode} · {kindLabel}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {st.hasResettable && <button type="button" onClick={() => { setSelectedParam(null); act.resetAllRecipeAdjustments() }} aria-label="Reset all Q-Menu adjustments" className="w-6 h-6 rounded-full bg-obsidian border border-amber/55 text-amber flex items-center justify-center p-0 cursor-pointer active:scale-95"><RotateCcw className="w-3 h-3" aria-hidden="true" /></button>}
          <CloseBtn onClick={onClose} label={t('a11y.closeQMenu')} />
        </div>
      </div>

      {isLocked && (
        <div className="px-2 py-1.5 rounded-[10px] bg-graphite border border-silver/16 flex items-center justify-between gap-1.5">
          <span className="font-body text-[8.5px] leading-[1.2] text-silver/88">Curated presets are read-only.</span>
          <button type="button" onClick={act.editCopyOfRecipe} className="px-2 py-1 rounded-full bg-obsidian border border-amber/70 font-mono font-extrabold text-[7.5px] text-amber uppercase shrink-0 cursor-pointer">EDIT COPY</button>
        </div>
      )}

      <div className="flex flex-col gap-1">
        {OCULAR_HUD_SPEC.quickMenuRows.map((row, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-1">
            {row.map((param) => {
              const [val, active] = cellDisplay[param.id]
              const isSel = selectedParam === param.id
              return (
                <button key={param.id} type="button" onClick={() => handleCellTap(param.id)} aria-label={`${param.name}, ${val}`} className={cn('relative h-[38px] px-1 rounded-[9px] border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors active:scale-95', isSel ? 'bg-amber/24 border-amber' : active ? 'bg-amber/14 border-amber/45' : 'bg-graphite border-silver/16')}>
                  <span className="font-mono font-bold text-[7px] leading-none text-silver/66">{param.code}</span>
                  <span className={cn('font-mono font-extrabold text-[9px] leading-none truncate max-w-full', active || isSel ? 'text-amber' : 'text-silver')}>{val}</span>
                  {isLocked && <Lock className="absolute top-1 right-1 w-1.5 h-1.5 text-silver/50" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {renderDrawer()}

      {!isFree ? (
        <div className="grid grid-cols-2 gap-1">
          {([['HALATION', st.halationLevel.toUpperCase(), st.halationLevel !== 'off', act.cycleHalationLevel], ['MONO FILTER', st.monoFilter, st.monoFilter !== 'STD', act.cycleMonoFilter]] as const).map(([label, val, on, fn]) => (
            <button key={label} type="button" onClick={() => !isLocked && fn()} className={cn('inphone-q__opt h-9 rounded-[10px] bg-graphite/90 border border-silver/16 flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95', on && 'bg-amber/16 border-amber/45')}>
              <span className="font-mono font-bold text-[7px] leading-none text-silver/68 uppercase">{label}</span>
              <b className={cn('font-mono font-extrabold text-[9px] leading-none uppercase', on ? 'text-amber' : 'text-silver')}>{val}</b>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-1.5 pt-1.5 border-t border-silver/12">
          <span className="px-1.5 py-0.5 rounded-full bg-burgundy text-silver font-mono font-extrabold text-[7px] leading-none tracking-[0.06em] shrink-0">PRO</span>
          <span className="flex-1 font-body font-medium text-[9px] leading-[1.2] text-silver/78 min-w-0 truncate">Halation and analog optics</span>
          <button type="button" onClick={() => act.setHudLayout('pro')} className="h-6 px-2.5 rounded-full bg-graphite border border-silver/24 text-silver font-body font-bold text-[8.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer hover:border-amber">See Pro</button>
        </div>
      )}
    </PhoneDialog>
  )
}

function RecipeSideMenu({ onClose }: { onClose: () => void }) {
  const { phoneRecipe, pinnedDialIds, hudLayout, dr, wbMode, wbKelvin } = useCameraStore(useShallow((s) => ({
    phoneRecipe: selectPhoneRecipe(s), pinnedDialIds: selectPinnedDialIds(s), hudLayout: s.hudLayout, dr: s.dr, wbMode: s.wbMode, wbKelvin: s.wbKelvin,
  })))
  const { selectPhoneRecipe: pickRecipe, toggleDialPin } = useCameraStore.getState()
  const [tab, setTab] = useState<'stocks' | 'customs'>(() => (phoneRecipe.kind === 'stock' ? 'stocks' : 'customs'))
  const isFree = hudLayout === 'free'
  const items: readonly PhoneRecipe[] = tab === 'stocks' ? ALL_STOCK_RECIPES : CURATED_PHONE_RECIPES
  const wbText = wbMode === 'auto' ? 'AUTO' : `${wbKelvin}K`

  return (
    <PhoneDialog label="Typographic Film Recipe Menu" title="Film Recipes" description="Browse film stocks and curated presets to preview or pin to the dial." onClose={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-34 flex overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(90deg, rgba(11,12,14,.96) 0%, rgba(17,18,21,.88) 62%, rgba(11,12,14,.18) 100%)' }} aria-hidden="true" />
      <m.div className="relative z-10 w-[78%] h-full pt-[36px] pb-4 pl-3.5 pr-2 flex flex-col text-silver" initial={{ x: -24 }} animate={{ x: 0 }} exit={{ x: -20 }} transition={SPRING_SHEET}>
        <Tabs.Root value={tab} onValueChange={(v) => setTab(v as 'stocks' | 'customs')} className="flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-silver/14">
            <Tabs.List className="flex items-end gap-3" aria-label="Recipe categories">
              {(['stocks', 'customs'] as const).map((id) => (
                <Tabs.Trigger key={id} value={id} className="group relative pb-1 bg-transparent border-0 flex items-baseline gap-1 cursor-pointer">
                  <span className="font-display font-semibold text-[11px] leading-none text-silver/60 group-data-[state=active]:text-silver">{id === 'stocks' ? 'Stocks' : 'Customs'}</span>
                  <span className="font-mono font-bold text-[8px] leading-none text-silver/55 group-data-[state=active]:text-amber">{id === 'stocks' ? ALL_STOCK_RECIPES.length : `0/${isFree ? 1 : 7}`}</span>
                  <span className="hidden group-data-[state=active]:block absolute inset-x-0 bottom-0 h-[1.5px] bg-amber" aria-hidden="true" />
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <CloseBtn onClick={onClose} label="Close Recipe Menu" className="bg-silver/10 border-0 hover:bg-silver/20" />
          </div>
          <Tabs.Content value={tab} data-deck-scroll="" className="flex-1 overflow-y-auto py-2.5 flex flex-col gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item) => {
              const active = phoneRecipe.id === item.id
              const locked = isFree && item.tier === 'pro'
              const pinned = pinnedDialIds.includes(item.id)
              const tier = item.kind === 'curated' ? 'RECIPE • FREE' : item.kind === 'camera' ? 'CAMERA • FREE' : item.tier.toUpperCase()
              return (
                <div key={item.id} className="flex items-start gap-2 py-1 px-1">
                  {active && <span className="w-6 h-6 rounded-[7px] shrink-0 border border-silver/35 flex items-center justify-center font-mono font-extrabold text-[7.5px] text-silver shadow" style={{ background: `linear-gradient(135deg, ${item.swatchGradient[0]}, ${item.swatchGradient[1]})` }} aria-hidden="true">{item.slotCode}</span>}
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <button type="button" onClick={() => pickRecipe(item.id as PhoneRecipeId)} className="min-w-0 flex items-center gap-1 bg-transparent border-0 p-0 text-left cursor-pointer">
                        <span className={cn('font-display leading-[1.1] truncate', active ? 'font-bold text-[14px] text-silver' : 'font-semibold text-[12px]', locked ? 'text-silver/50' : !active && 'text-silver/58 hover:text-silver/85')}>{item.name}</span>
                        {locked && <Lock className="w-2 h-2 text-amber shrink-0" aria-hidden="true" />}
                      </button>
                      {active && <button type="button" onClick={() => toggleDialPin(item.id)} className={cn('inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[5px] border font-mono font-extrabold text-[7px] leading-none uppercase shrink-0 cursor-pointer', pinned ? 'bg-emerald/15 border-emerald/45 text-emerald' : 'bg-graphite/65 border-silver/18 text-silver/75')}>{pinned && <Check className="w-2 h-2" aria-hidden="true" />}<span>{pinned ? 'DIAL' : 'PIN'}</span></button>}
                    </div>
                    {active && <div className="flex flex-col gap-0.5 pt-0.5"><span className="font-mono font-extrabold text-[7.5px] leading-none tracking-[0.04em] text-amber uppercase">{wbText} • {dr} • {tier}</span><p className="m-0 font-body text-[8.5px] leading-[1.25] text-silver/76 line-clamp-2">{item.subtitle}</p></div>}
                  </div>
                </div>
              )
            })}
          </Tabs.Content>
        </Tabs.Root>
        <div className="pt-2 border-t border-silver/12 flex items-center justify-between font-mono font-bold text-[7.5px] leading-none uppercase">
          <span className={pinnedDialIds.length >= 10 ? 'text-amber' : 'text-silver/75'}>DIAL {pinnedDialIds.length}/10</span><span className="text-emerald">RAW DNG</span>
        </div>
      </m.div>
      <button type="button" onClick={onClose} aria-label="Return to Viewfinder" className="relative z-10 flex-1 h-full bg-transparent border-0 p-0 cursor-pointer" />
    </PhoneDialog>
  )
}

function SettingsQuickSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const { hudLayout, framingGuide } = useCameraStore(useShallow((s) => ({ hudLayout: s.hudLayout, framingGuide: s.framingGuide })))
  const { setHudLayout, cycleFramingGuide } = useCameraStore.getState()
  const guideLabel = framingGuide === 'clean' ? t('phone.clear') : framingGuide === 'ruleOfThirds' ? t('phone.grid') : t('phone.range')

  return (
    <PhoneDialog label="Camera Settings" title="Camera Settings" description="Configure HUD layout and viewfinder framing guides." onClose={onClose} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-36 flex flex-col justify-start pt-16 px-3 bg-obsidian/65 backdrop-blur-xs reduced-transparency:bg-obsidian/95">
      <m.div className={cn('p-3 rounded-[18px] border border-silver/24 shadow-[0_16px_36px_rgba(0,0,0,.64)] flex flex-col gap-2.5 text-silver', GLASS)} initial={{ y: -8, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -6, scale: 0.98 }} transition={SPRING_SHEET} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2"><span className="font-mono font-bold text-[8.5px] tracking-[0.1em] uppercase text-silver/68">CAMERA SETTINGS</span><CloseBtn onClick={onClose} label="Close settings" /></div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono font-bold text-[7.5px] tracking-[0.08em] uppercase text-silver/58">HUD LAYOUT</span>
          <ToggleGroup.Root type="single" value={hudLayout} onValueChange={(v) => { if (v) { setHudLayout(v as HudLayout); onClose() } }} aria-label={t('a11y.phoneHudLayout')} className="grid grid-cols-2 gap-1.5">
            {(['free', 'pro'] as const).map((mode) => <ToggleGroup.Item key={mode} value={mode} className="h-8 rounded-[10px] border font-mono font-bold text-[9px] uppercase cursor-pointer bg-graphite/80 border-silver/16 text-silver/85 data-[state=on]:bg-amber/20 data-[state=on]:border-amber data-[state=on]:text-amber">{mode === 'free' ? t('sim.free') : 'Pro'}</ToggleGroup.Item>)}
          </ToggleGroup.Root>
        </div>
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[10px] bg-graphite/75 border border-silver/14">
          <span className="font-body font-semibold text-[10px] text-silver">Framing Guide</span>
          <button type="button" onClick={cycleFramingGuide} className="px-2 py-1 rounded-full bg-obsidian border border-amber/55 font-mono font-bold text-[8px] text-amber uppercase cursor-pointer active:scale-95">{guideLabel}</button>
        </div>
      </m.div>
    </PhoneDialog>
  )
}

export function PhoneMenuOverlay({ menu, onClose }: { menu: PhoneMenu; onClose: () => void }) {
  if (menu === 'q') return <QuickMenuDialog onClose={onClose} />
  if (menu === 'recipe') return <RecipeSideMenu onClose={onClose} />
  return <SettingsQuickSheet onClose={onClose} />
}
