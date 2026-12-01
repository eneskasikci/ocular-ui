import { memo, useState } from 'react'
import { Toggle, ToggleGroup } from 'radix-ui'
import { RECIPES, type FilmId } from '../../data/recipes'
import { selectFeaturedFilmId, selectPhoneRecipe, selectRawCompare, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { LABEL_CLS, PANEL_CLS, PanelHeader, RangeSlider, RESET_BTN_CLS } from './controls'

function RawWipeSlider({ labelId, ariaLabel }: { labelId: string; ariaLabel: string }) {
  const rawSplit = useCameraStore((s) => s.rawSplit)
  const [dragging, setDragging] = useState<number | null>(null)
  const { setRawSplitLive, setRawSplit } = useCameraStore.getState()
  return (
    <RangeSlider
      min={8}
      max={92}
      step={1}
      value={dragging ?? rawSplit}
      ariaLabel={ariaLabel}
      ariaLabelledBy={labelId}
      onValueChange={(v) => { setDragging(v); setRawSplitLive(v) }}
      onValueCommit={(v) => { setDragging(null); setRawSplit(v) }}
    />
  )
}

export const RawPanel = memo(function RawPanel({ headingId }: { headingId: string }) {
  const { t } = useI18n()
  const filmId = useCameraStore(selectFeaturedFilmId)
  const slotCode = useCameraStore((s) => selectPhoneRecipe(s).slotCode)
  const rawCompare = useCameraStore(selectRawCompare)
  const { toggleRawCompare, selectFilmForRaw } = useCameraStore.getState()

  return (
    <div className="flex flex-col gap-3.5">
      <PanelHeader id={headingId} heading={t('raw.heading')} lede={t('raw.lede')} />
      <div className={cn(PANEL_CLS, 'flex flex-col gap-3.5')}>
        <div className="flex items-center justify-between gap-3">
          <span id={`raw-wipe-${headingId}`} className={LABEL_CLS}>{t('raw.wipeLabel', { code: slotCode })}</span>
          <Toggle.Root pressed={rawCompare} onPressedChange={toggleRawCompare} className={RESET_BTN_CLS}>
            {rawCompare ? t('raw.splitOn') : t('raw.splitOff')}
          </Toggle.Root>
        </div>
        <RawWipeSlider labelId={`raw-wipe-${headingId}`} ariaLabel={t('a11y.darkroomWipePosition')} />
        <ToggleGroup.Root
          type="single"
          value={filmId ?? ''}
          aria-label={t('a11y.redevelopWithStock')}
          onValueChange={(v) => { if (v) selectFilmForRaw(v as FilmId) }}
          className="ocular-well flex flex-wrap gap-0.5 p-[3px] mt-0.5 rounded-[14px]"
        >
          {RECIPES.map((r) => (
            <ToggleGroup.Item
              key={r.id}
              value={r.id}
              className="ocular-key relative flex-1 inline-flex items-center justify-center min-h-[34px] px-3 rounded-[11px] font-mono font-bold text-[0.74rem] leading-none tracking-[0.08em] text-silver cursor-pointer z-1"
            >
              {r.code}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <ul
          className="pt-3 border-t border-hair flex flex-wrap items-center gap-x-4 gap-y-2 list-none m-0 p-0 font-mono font-bold text-[0.72rem] leading-none tracking-[0.1em] uppercase"
          aria-label={t('a11y.rawSpecs')}
        >
          {(['BAYER DNG', 'PRORAW', t('raw.chips.exifRecipe'), t('raw.chips.nonDestructive')] as const).map((label, i) => (
            <li key={label} className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', i === 0 ? 'text-amber' : 'text-ink-muted')}>
              <span className={cn('w-1 h-1 rounded-full shrink-0', i === 0 ? 'bg-amber' : 'bg-silver/45')} aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
})
