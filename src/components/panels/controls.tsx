import type { ReactNode } from 'react'
import * as m from 'motion/react-m'
import { Slider, ToggleGroup } from 'radix-ui'
import { cn } from '../../lib/cn'
import { SPRING_DETENT } from '../../lib/motion'

export const PANEL_CLS = 'p-4 xs:px-5 xs:py-[18px] rounded-[24px] bg-[linear-gradient(180deg,rgba(22,24,30,.94),rgba(11,12,14,.97))] border border-hair shadow-[0_24px_60px_rgba(0,0,0,.48),inset_0_1px_0_rgba(243,241,236,.08)] max-w-[520px] reduced-transparency:bg-graphite reduced-transparency:bg-none'
export const LABEL_CLS = 'font-mono font-bold text-[0.75rem] leading-[1.2] tracking-[0.1em] uppercase text-ink-subtle'
export const RESET_BTN_CLS = 'min-h-8 px-2.5 rounded-full bg-graphite/90 border border-hair-strong font-mono font-bold text-[0.72rem] leading-none tracking-[0.08em] text-silver cursor-pointer data-[state=on]:border-amber data-[state=on]:text-amber'

export function PanelHeader({ id, heading, lede }: { id: string; heading: string; lede: string }) {
  return (
    <div className="pool-scrim">
      <h2 id={id} className="font-display font-bold text-[clamp(1.55rem,2.8vw,2.35rem)] leading-[1.03] tracking-[-0.025em] max-w-[18ch] [overflow-wrap:break-word]">{heading}</h2>
      <p className="text-[clamp(.96rem,1.4vw,1.06rem)] leading-[1.5] text-ink-muted max-w-[40ch] mt-1.5 mb-0 tracking-[-0.01em]">{lede}</p>
    </div>
  )
}

export function Field({ label, labelId, right, children }: { label: string; labelId?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      {right ? <div className="flex items-center justify-between gap-3"><span id={labelId} className={LABEL_CLS}>{label}</span>{right}</div> : <span id={labelId} className={LABEL_CLS}>{label}</span>}
      {children}
    </div>
  )
}

export interface RangeSliderProps {
  value: number
  min: number
  max: number
  step: number
  onValueChange: (val: number) => void
  onValueCommit?: (val: number) => void
  ariaLabel: string
  ariaLabelledBy?: string
  ariaValueText?: string
  className?: string
  compact?: boolean
}

export function RangeSlider({ value, min, max, step, onValueChange, onValueCommit, ariaLabel, ariaLabelledBy, ariaValueText, className, compact }: RangeSliderProps) {
  return (
    <Slider.Root
      min={min} max={max} step={step} value={[value]} aria-labelledby={ariaLabelledBy}
      onValueChange={([v]) => onValueChange(v)}
      onValueCommit={onValueCommit ? ([v]) => onValueCommit(v) : undefined}
      className={cn('relative flex w-full touch-none select-none items-center cursor-pointer', compact ? 'h-4' : 'h-8', className)}
    >
      <Slider.Track className={cn('relative w-full grow rounded-full', compact ? 'h-1 bg-silver/20' : 'h-1.5 bg-silver/18 border border-silver/12')}>
        <Slider.Range className={cn('absolute h-full rounded-full', compact ? 'bg-amber/55' : 'bg-amber/35')} />
      </Slider.Track>
      <Slider.Thumb aria-label={ariaLabel} aria-valuetext={ariaValueText} className={cn('block rounded-full bg-amber border-obsidian cursor-grab active:cursor-grabbing', compact ? 'w-3.5 h-3.5 border' : 'w-[22px] h-[22px] border-2 shadow-[0_2px_8px_rgba(0,0,0,.5)]')} />
    </Slider.Root>
  )
}

export function SegmentedControl<T extends string>({
  ariaLabel, value, options, className, onChange,
}: {
  ariaLabel: string; value: T; options: readonly { readonly value: T; readonly label: string; readonly pro?: boolean }[]; className?: string; onChange: (value: T) => void
}) {
  const activeIdx = options.findIndex((o) => o.value === value)
  return (
    <ToggleGroup.Root
      type="single" value={value} aria-label={ariaLabel}
      onValueChange={(v) => { if (v) onChange(v as T) }}
      className={cn('relative grid p-1 rounded-[14px] bg-graphite/68 border border-hair', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {activeIdx >= 0 && (
        <m.span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-[10px] bg-amber/16 border border-amber/58"
          style={{ width: `calc((100% - 8px) / ${options.length})` }}
          initial={false} animate={{ x: `${activeIdx * 100}%` }} transition={SPRING_DETENT}
        />
      )}
      {options.map((opt) => (
        <ToggleGroup.Item key={opt.value} value={opt.value} className="relative z-1 min-h-[38px] px-1.5 border-0 rounded-[10px] bg-transparent inline-flex items-center justify-center gap-1 font-mono font-bold text-[0.75rem] leading-none tabular-nums tracking-[0.04em] text-ink-muted whitespace-nowrap cursor-pointer transition-colors hover:text-silver data-[state=on]:text-amber">
          <span>{opt.label}</span>
          {opt.pro && <em className="not-italic text-[0.68rem] text-amber tracking-[0.06em]">PRO</em>}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
