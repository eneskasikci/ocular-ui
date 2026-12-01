import { memo } from 'react'
import { ToggleGroup } from 'radix-ui'
import { PHOTO_MAP } from '../../data/photos'
import { PHONE_RECIPE_MAP, RECIPE_MAP, RECIPES, type AllStockId, type FilmId } from '../../data/recipes'
import { selectFeaturedFilmId, selectPhoneRecipe, useCameraStore } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { PANEL_CLS, PanelHeader } from './controls'

const EXTRA_PRO_STOCKS: readonly AllStockId[] = ['ra', 'et', 'as', 'pnh', 'pns']

export const RecipesPanel = memo(function RecipesPanel({ headingId }: { headingId: string }) {
  const { t } = useI18n()
  const photoName = useCameraStore((s) => PHOTO_MAP[s.photoId].name)
  const filmId = useCameraStore(selectFeaturedFilmId)
  const phoneRecipe = useCameraStore(selectPhoneRecipe)
  const moreStocksRaw = t('recipes.moreStocks')
  const colonIdx = moreStocksRaw.search(/[:：]/)
  const moreLabel = colonIdx > 0 ? moreStocksRaw.slice(0, colonIdx).trim() : moreStocksRaw

  return (
    <div className="flex flex-col gap-3.5">
      <PanelHeader id={headingId} heading={t('recipes.heading')} lede={t('recipes.lede', { photo: photoName })} />
      <div className={PANEL_CLS}>
        <ToggleGroup.Root
          type="single"
          value={filmId ?? ''}
          aria-label={t('a11y.filmLooks')}
          onValueChange={(v) => { if (v) useCameraStore.getState().selectFilm(v as FilmId) }}
          className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-1.5"
        >
          {RECIPES.map((r) => (
            <ToggleGroup.Item
              key={r.id}
              value={r.id}
              className="group relative flex flex-col justify-between gap-1.5 w-full min-h-[68px] pl-3.5 pr-2.5 py-2.5 text-left rounded-[14px] overflow-hidden bg-deep/78 border border-hair cursor-pointer transition-[background-color,border-color] duration-180 ease-ocular hover:bg-graphite/60 hover:border-hair-strong active:scale-[0.98]"
            >
              {/* 35mm film canister emulsion stripe along left rail */}
              <span className="pointer-events-none absolute inset-y-0 left-0 w-[3px] flex flex-col" aria-hidden="true">
                {r.swatch.map((hex) => <span key={hex} className="block flex-1 w-full" style={{ background: hex }} />)}
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[14px] border border-amber bg-amber/10 pointer-events-none opacity-0 transition-opacity duration-180 ease-ocular motion-reduce:transition-none group-data-[state=on]:opacity-100"
              />
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[0.76rem] leading-none tracking-[0.1em] text-silver group-data-[state=on]:text-amber">
                  {r.id === filmId && <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />}
                  <span>{r.code}</span>
                </span>
                <span className={cn('font-mono font-bold text-[0.66rem] leading-none tracking-[0.1em]', r.tier === 'pro' ? 'text-amber/90' : 'text-ink-subtle')}>
                  {r.tier === 'pro' ? 'PRO' : t('recipes.freeBadge')}
                </span>
              </div>
              <b className="font-display font-bold text-[0.88rem] leading-[1.15] text-silver">{r.name}</b>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <div className="mt-3.5 pt-3 border-t border-hair flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="font-body font-medium text-[0.92rem] leading-[1.3] text-silver">{filmId ? t(`recipes.summaries.${filmId}`) : phoneRecipe.subtitle}</span>
          <div className="flex flex-wrap gap-2.5 font-mono font-bold text-[0.72rem] leading-none tracking-[0.08em] uppercase text-ink-subtle">
            <span className="text-amber">{filmId ? RECIPE_MAP[filmId].wb : `${phoneRecipe.params.wbKelvin}K`}</span>
            <span>{t('recipes.shownCount')}</span>
            <span>{t('recipes.customSlots')}</span>
          </div>
        </div>
        <div className="mt-3 p-3 rounded-[14px] border border-amber/30 bg-[linear-gradient(108deg,rgba(122,28,46,0.34)_0%,rgba(14,15,20,0.88)_68%)] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[0.72rem] leading-none tracking-[0.12em] uppercase text-amber">
              <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />
              <span>{moreLabel}</span>
            </span>
            <span className="font-mono font-bold text-[0.66rem] leading-none tracking-[0.1em] uppercase text-silver/70">+5 PRO</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EXTRA_PRO_STOCKS.map((id) => {
              const stock = PHONE_RECIPE_MAP[id]
              const active = phoneRecipe.id === id
              return (
                <button
                  key={id}
                  type="button"
                  data-state={active ? 'on' : 'off'}
                  aria-pressed={active}
                  onClick={() => useCameraStore.getState().selectPhoneRecipe(id)}
                  className="ocular-key inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-full font-mono text-[0.7rem] leading-none tracking-[0.04em] text-silver cursor-pointer"
                >
                  <strong className={cn('font-bold tracking-[0.08em]', active ? 'text-amber' : 'text-amber/90')}>{stock.slotCode}</strong>
                  <span className={cn('font-body font-medium text-[0.75rem]', active ? 'text-silver' : 'text-silver/88')}>{stock.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
})
