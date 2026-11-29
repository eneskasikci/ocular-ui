import { memo, useMemo } from 'react'
import { Toggle } from 'radix-ui'
import { ASPECT_RATIOS, formatEv, GRAIN_LEVELS, HUD_DR_MODES, LENSES, type LensMm } from '../../data/recipes'
import { selectGrain, selectHalation, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { Field, PANEL_CLS, PanelHeader, RangeSlider, RESET_BTN_CLS, SegmentedControl } from './controls'

const DR_OPTIONS = HUD_DR_MODES.map((m) => ({ value: m, label: m }))
const RATIO_OPTIONS = ASPECT_RATIOS.map((r) => ({ value: r.id, label: r.label, pro: r.pro }))
const LENS_OPTIONS = LENSES.map((mm) => ({ value: String(mm), label: `${mm}mm` }))
const onSelectLens = (v: string) => useCameraStore.getState().selectLens(Number(v) as LensMm)

const EvField = memo(function EvField({ headingId }: { headingId: string }) {
  const { t } = useI18n()
  const ev = useCameraStore((s) => s.ev)
  const setEv = useCameraStore.getState().setEv
  return (
    <Field
      label={t('capture.exposureBias')} labelId={`ev-label-${headingId}`}
      right={
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-[0.82rem] leading-none tabular-nums text-amber">{formatEv(ev)} EV</span>
          {Math.abs(ev) > 0.05 && <button type="button" className={RESET_BTN_CLS} onClick={() => setEv(0)}>0 EV</button>}
        </div>
      }
    >
      <RangeSlider min={-3} max={3} step={1 / 3} value={ev} ariaLabel={t('a11y.exposureBiasEv')} ariaLabelledBy={`ev-label-${headingId}`} onValueChange={setEv} />
    </Field>
  )
})

export const CapturePanel = memo(function CapturePanel({ headingId }: { headingId: string }) {
  const { t } = useI18n()
  const dr = useCameraStore((s) => s.dr)
  const aspect = useCameraStore((s) => s.aspect)
  const grain = useCameraStore(selectGrain)
  const halation = useCameraStore(selectHalation)
  const lens = useCameraStore((s) => s.lens)
  const actions = useCameraStore.getState()
  const grainOptions = useMemo(() => GRAIN_LEVELS.map((g) => ({ value: g, label: t(`capture.grainLevels.${g}`) })), [t])

  return (
    <div className="flex flex-col gap-3.5">
      <PanelHeader id={headingId} heading={t('capture.heading')} lede={t('capture.lede')} />
      <div className={cn(PANEL_CLS, 'flex flex-col gap-[11px]')}>
        <EvField headingId={headingId} />
        <Field label={t('capture.dynamicRange')}>
          <SegmentedControl ariaLabel={t('a11y.dynamicRangeModes')} value={dr} options={DR_OPTIONS} onChange={actions.setDr} />
        </Field>
        <Field label={t('capture.framingRatio')}>
          <SegmentedControl ariaLabel={t('a11y.aspectRatios')} value={aspect} options={RATIO_OPTIONS} onChange={actions.setAspect} />
        </Field>
        <div className="grid grid-cols-1 xs:grid-cols-[1.25fr_0.75fr] xs:items-end gap-3">
          <Field label={t('capture.filmGrain')}>
            <SegmentedControl ariaLabel={t('a11y.filmGrainStrength')} value={grain} options={grainOptions} onChange={actions.setGrain} />
          </Field>
          <Field label={t('capture.analogOptics')}>
            <Toggle.Root pressed={halation} onPressedChange={actions.toggleHalation} className="w-full min-h-[44px] px-3.5 rounded-[14px] bg-graphite/78 border border-hair flex items-center justify-between gap-2 font-mono font-bold text-[0.78rem] leading-none tracking-[0.08em] text-silver cursor-pointer transition-[border-color,background-color] duration-180 ease-ocular data-[state=on]:border-amber data-[state=on]:bg-amber/16 data-[state=on]:text-amber">
              <span>{t('capture.halation')}</span>
              <em className="not-italic text-[0.68rem] text-amber tracking-[0.06em]">PRO</em>
            </Toggle.Root>
          </Field>
        </div>
        <Field label={t('capture.primes')}>
          <SegmentedControl ariaLabel={t('a11y.primeFocalLengths')} value={String(lens)} options={LENS_OPTIONS} onChange={onSelectLens} />
        </Field>
      </div>
    </div>
  )
})
