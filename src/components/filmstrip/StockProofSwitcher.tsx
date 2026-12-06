import { memo, useCallback, useRef, useState } from 'react'
import { OCULAR_FILM_STOCKS } from '../../generated/ocularSpec'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'

export type ProofStockId = 'std' | 'cn' | 'vv' | 'ac' | 'nn'

interface ProofStockOption {
  readonly id: ProofStockId
  readonly code: string
  readonly name: string
  readonly tier: 'free' | 'pro'
  readonly accent: string
  readonly src: string
}

const PROOF_ACCENT: Record<ProofStockId, string> = {
  std: '#24A876',
  cn: '#E8832A',
  vv: '#3B9B7B',
  ac: '#D8D5CE',
  nn: '#C86D3B',
}

const PROOF_IDS: readonly ProofStockId[] = ['std', 'cn', 'vv', 'ac', 'nn']
const STOCK_BY_ID = Object.fromEntries(OCULAR_FILM_STOCKS.map((s) => [s.id, s]))

const PROOF_STOCKS: readonly ProofStockOption[] = PROOF_IDS.map((id) => {
  const spec = STOCK_BY_ID[id]
  return {
    id,
    code: spec.code,
    name: spec.name,
    tier: spec.tier,
    accent: PROOF_ACCENT[id],
    src: `/photos/stock-proof-${id}.webp`,
  }
})

/**
 * Interactive WebP film-look selector for Frame 01A.
 * Swaps real pre-rendered Metal WebP captures of the exact same scene via opacity crossfade.
 */
export const StockProofSwitcher = memo(function StockProofSwitcher({ reducedMotion }: { reducedMotion: boolean }) {
  const { t } = useI18n()
  const [selected, setSelected] = useState<ProofStockId>('std')
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const activeStock = PROOF_STOCKS.find((s) => s.id === selected) ?? PROOF_STOCKS[0]

  const onKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const nextIndex = e.key === 'ArrowRight'
      ? (index + 1) % PROOF_STOCKS.length
      : (index - 1 + PROOF_STOCKS.length) % PROOF_STOCKS.length
    const next = PROOF_STOCKS[nextIndex]
    setSelected(next.id)
    btnRefs.current[next.id]?.focus()
  }, [])

  return (
    <section className="flex flex-col gap-2.5 w-full" aria-label={t('film.stocksRegion')}>
      <div className="relative aspect-[3/2] max-h-[215px] w-full overflow-hidden rounded-[4px] border border-hair bg-obsidian">
        {PROOF_STOCKS.map((stock, idx) => {
          const isCurrent = stock.id === selected
          return (
            <img
              key={stock.id}
              src={stock.src}
              width={1200}
              height={800}
              alt={t('film.altStockProof', { name: stock.name, code: stock.code })}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding={idx === 0 ? 'sync' : 'async'}
              fetchPriority={idx === 0 ? 'high' : undefined}
              className={cn(
                'absolute inset-0 w-full h-full object-cover select-none',
                reducedMotion ? '' : 'transition-opacity duration-[220ms] ease-ocular',
                isCurrent ? 'opacity-100 z-1' : 'opacity-0 z-0 pointer-events-none',
              )}
              aria-hidden={!isCurrent}
            />
          )
        })}
        <div
          className="pointer-events-none absolute top-3 left-3 z-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-[3px] bg-obsidian/86 border border-hair-strong font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-silver"
        >
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: activeStock.accent }} aria-hidden="true" />
          <span>{activeStock.code} · {activeStock.name}</span>
          <span className={activeStock.tier === 'pro' ? 'text-amber' : 'text-emerald-ink'}>
            {activeStock.tier === 'pro' ? 'PRO' : t('recipes.freeBadge')}
          </span>
        </div>
      </div>

      <fieldset className="border-0 p-0 m-0 flex flex-wrap gap-1.5">
        <legend className="sr-only">{t('a11y.filmLooks')}</legend>
        {PROOF_STOCKS.map((stock, index) => {
          const pressed = stock.id === selected
          return (
            <button
              key={stock.id}
              ref={(el) => { btnRefs.current[stock.id] = el }}
              type="button"
              aria-pressed={pressed}
              data-state={pressed ? 'on' : 'off'}
              onClick={() => setSelected(stock.id)}
              onKeyDown={(e) => onKeyDown(index, e)}
              className={cn(
                'ocular-key inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 py-1.5 rounded-[4px] font-mono font-bold text-[11px] leading-none tracking-[0.08em] uppercase cursor-pointer',
                pressed ? 'text-amber' : 'text-silver/88',
              )}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stock.accent }} aria-hidden="true" />
              <span>{stock.name}</span>
            </button>
          )
        })}
      </fieldset>
    </section>
  )
})
