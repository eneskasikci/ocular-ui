import { memo, type ReactNode } from 'react'
import * as m from 'motion/react-m'
import { Slider, ToggleGroup } from 'radix-ui'
import { cn } from '../../lib/cn'
import { SPRING_DETENT } from '../../lib/motion'

export const PANEL_CLS = 'ocular-plate rounded-[24px] border-x border-hair p-4 pt-5 xs:px-6 xs:py-5 max-w-[520px]'
export const LABEL_CLS = 'font-mono font-bold text-[0.72rem] leading-[1.2] tracking-[0.12em] uppercase text-ink-subtle'
export const RESET_BTN_CLS =
  'ocular-key min-h-8 px-3 rounded-full font-mono font-bold text-[0.7rem] leading-none tracking-[0.1em] uppercase text-silver cursor-pointer'

export const PanelHeader = ({ id, heading, lede }: { id: string; heading: string; lede: string }) => (
  <div className="max-w-[520px]">
    <h2
      id={id}
      className="font-display font-bold text-[clamp(1.6rem,2.9vw,2.45rem)] leading-[0.98] tracking-(--display-tracking) text-silver max-w-[18ch] [overflow-wrap:break-word]"
    >
      {heading}
    </h2>
    <p className="text-[clamp(.95rem,1.4vw,1.04rem)] leading-[1.5] text-ink-muted max-w-[42ch] mt-2 mb-0 tracking-[-0.01em]">{lede}</p>
  </div>
)

export const Field = ({ label, labelId, right, children }: { label: string; labelId?: string; right?: ReactNode; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    {right ? (
      <div className="flex items-center justify-between gap-3">
        <span id={labelId} className={LABEL_CLS}>{label}</span>
        {right}
      </div>
    ) : (
      <span id={labelId} className={LABEL_CLS}>{label}</span>
    )}
    {children}
  </div>
)

export interface RangeSliderProps {
  value: number; min: number; max: number; step: number
  onValueChange: (val: number) => void; onValueCommit?: (val: number) => void
  ariaLabel: string; ariaLabelledBy?: string; ariaValueText?: string; className?: string; compact?: boolean
}

export function RangeSlider({ value, min, max, step, onValueChange, onValueCommit, ariaLabel, ariaLabelledBy, ariaValueText, className, compact }: RangeSliderProps) {
  return (
    <Slider.Root
      min={min} max={max} step={step} value={[value]} aria-labelledby={ariaLabelledBy}
      onValueChange={([v]) => onValueChange(v)}
      onValueCommit={onValueCommit ? ([v]) => onValueCommit(v) : undefined}
      className={cn('relative flex w-full touch-none select-none items-center cursor-pointer', compact ? 'h-4' : 'h-8', className)}
    >
      <Slider.Track className={cn('relative w-full grow rounded-[1px]', compact ? 'h-[3px] bg-silver/22' : 'h-[2px] bg-silver/20')}>
        <Slider.Range className={cn('absolute h-full rounded-[1px]', compact ? 'bg-amber/75' : 'bg-amber/70')} />
      </Slider.Track>
      <Slider.Thumb
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        className={cn(
          'block bg-amber border-obsidian cursor-grab active:cursor-grabbing',
          compact ? 'w-3 h-3 rounded-full border' : 'w-3.5 h-5 rounded-[2px] border',
        )}
      />
    </Slider.Root>
  )
}

function SegmentedControlBase<T extends string>({
  ariaLabel, value, options, className, onChange,
}: {
  ariaLabel: string; value: T; options: readonly { readonly value: T; readonly label: string; readonly pro?: boolean }[]; className?: string; onChange: (value: T) => void
}) {
  const activeIdx = options.findIndex((o) => o.value === value)
  return (
    <ToggleGroup.Root
      type="single" value={value} aria-label={ariaLabel}
      onValueChange={(v) => { if (v) onChange(v as T) }}
      className={cn('ocular-well relative grid p-[3px] rounded-[10px]', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {activeIdx >= 0 && (
        <m.span
          aria-hidden="true"
          className="ocular-cap pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] rounded-[7px] flex items-start justify-center"
          style={{ width: `calc((100% - 6px) / ${options.length})` }}
          initial={false}
          animate={{ x: `${activeIdx * 100}%` }}
          transition={SPRING_DETENT}
        >
          <span className="mt-[2px] w-3 h-[2px] rounded-full bg-amber" />
        </m.span>
      )}
      {options.map((opt) => (
        <ToggleGroup.Item
          key={opt.value}
          value={opt.value}
          className="relative z-1 min-h-[36px] px-1.5 border-0 rounded-[7px] bg-transparent inline-flex items-center justify-center gap-1 font-mono font-bold text-[0.73rem] leading-none tabular-nums tracking-[0.05em] text-ink-subtle whitespace-nowrap cursor-pointer transition-colors hover:text-silver data-[state=on]:text-silver"
        >
          <span>{opt.label}</span>
          {opt.pro && <em className="not-italic text-[0.63rem] text-amber tracking-[0.08em]">PRO</em>}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

export const SegmentedControl = memo(SegmentedControlBase) as typeof SegmentedControlBase
