import { memo, useState } from 'react'
import { Toggle, ToggleGroup } from 'radix-ui'
import { RECIPES, type FilmId } from '../../data/recipes'
import { selectFeaturedFilmId, selectPhoneRecipe, selectRawCompare, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { LABEL_CLS, PANEL_CLS, PanelHeader, RangeSlider, RESET_BTN_CLS } from './controls'

const CHIP = 'inline-flex items-center min-h-[34px] px-3 rounded-full bg-obsidian/90 border font-mono font-bold text-[0.75rem] leading-none tracking-[0.06em] whitespace-nowrap reduced-transparency:bg-graphite'

function RawWipeSlider({ labelId, ariaLabel }: { labelId: string; ariaLabel: string }) {
  const rawSplit = useCameraStore((s) => s.rawSplit)
  const [dragging, setDragging] = useState<number | null>(null)
  const { setRawSplitLive, setRawSplit } = useCameraStore.getState()
  return (
    <RangeSlider
      min={8} max={92} step={1} value={dragging ?? rawSplit} ariaLabel={ariaLabel} ariaLabelledBy={labelId}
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
      <div className={cn(PANEL_CLS, 'flex flex-col gap-[13px]')}>
        <div className="flex items-center justify-between gap-3">
          <span id={`raw-wipe-${headingId}`} className={LABEL_CLS}>{t('raw.wipeLabel', { code: slotCode })}</span>
          <Toggle.Root pressed={rawCompare} onPressedChange={toggleRawCompare} className={RESET_BTN_CLS}>
            {rawCompare ? t('raw.splitOn') : t('raw.splitOff')}
          </Toggle.Root>
        </div>
        <RawWipeSlider labelId={`raw-wipe-${headingId}`} ariaLabel={t('a11y.darkroomWipePosition')} />
        <ToggleGroup.Root
          type="single" value={filmId ?? ''} aria-label={t('a11y.redevelopWithStock')}
          onValueChange={(v) => { if (v) selectFilmForRaw(v as FilmId) }}
          className="flex flex-wrap gap-2 mt-1 mb-0.5"
        >
          {RECIPES.map((r) => (
            <ToggleGroup.Item key={r.id} value={r.id} className="relative inline-flex items-center min-h-[38px] px-[13px] rounded-full bg-obsidian/84 border border-hair font-mono font-bold text-[0.78rem] leading-none tracking-[0.06em] text-silver cursor-pointer z-1 transition-colors duration-180 ease-ocular hover:border-hair-strong data-[state=on]:border-amber data-[state=on]:bg-amber/18 data-[state=on]:text-amber">
              {r.code}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <ul className="flex flex-wrap gap-2 list-none m-0 p-0" aria-label={t('a11y.rawSpecs')}>
          <li className={cn(CHIP, 'text-amber border-amber/60')}>BAYER DNG</li>
          <li className={cn(CHIP, 'text-ink border-hair')}>PRORAW</li>
          <li className={cn(CHIP, 'text-ink border-hair')}>{t('raw.chips.exifRecipe')}</li>
          <li className={cn(CHIP, 'text-ink border-hair')}>{t('raw.chips.nonDestructive')}</li>
        </ul>
      </div>
    </div>
  )
})
