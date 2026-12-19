import { useI18n } from '../i18n'
import { memo, type ReactNode } from 'react'
import { CornerBrackets } from './Chrome'
import { cn } from '../config'
const SPROCKET_TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Crect x='7' y='9' width='14' height='10' rx='2' fill='%23050608' stroke='rgba(243,241,236,0.22)' stroke-width='1'/%3E%3Cline x1='8' y1='20' x2='20' y2='20' stroke='rgba(243,241,236,0.14)' stroke-width='1'/%3E%3C/svg%3E")`

const SprocketRail = () => (
  <div
    className="relative w-7 xs:w-8 shrink-0 select-none bg-[linear-gradient(90deg,rgba(68,36,14,0.92)_0%,rgba(34,18,7,0.96)_52%,rgba(22,13,6,0.98)_100%)] border-x border-amber/15"
    aria-hidden="true"
  >
    <div
      className="absolute inset-0 bg-repeat-y bg-top"
      style={{ backgroundImage: SPROCKET_TILE_BG, backgroundSize: '28px 28px' }}
    />
  </div>
)
const EdgeBar = ({ code, brand, active }: { code: string; brand: string; active: boolean }) => (
  <div
    className="relative flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-4 py-1.5 select-none min-w-0 bg-[linear-gradient(180deg,rgba(50,27,11,0.92)_0%,rgba(22,13,7,0.98)_100%)] border-y border-amber/15 font-mono font-bold text-[11px] leading-none tracking-[0.16em] uppercase tabular-nums"
    aria-hidden="true"
  >
    <span className={cn('transition-colors duration-200', active ? 'text-amber' : 'text-silver/75')}>
      ▸ {code}
    </span>
    <span className={cn('transition-colors duration-200', active ? 'text-amber/90' : 'text-silver/52')}>
      {brand}
    </span>
  </div>
)
export const FilmFrame = memo(function FilmFrame({
  id,
  code,
  brand,
  heading,
  lede,
  active,
  isLast = false,
  isDesktop,
  children,
}: {
  id: string
  code: string
  brand: string
  heading: string
  lede: string
  active: boolean
  isLast?: boolean
  isDesktop: boolean
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <article
      inert={isDesktop && !active}
      id={id}
      aria-labelledby={`h-${id}`}
      className={cn(
        'relative flex items-stretch overflow-hidden border-x border-amber/22 bg-[linear-gradient(155deg,#1d1610_0%,#120e0a_52%,#0d0a08_100%)]',
        isDesktop ? 'w-full h-[min(58svh,560px)]' : 'w-full',
        isLast ? 'rounded-b-[6px]' : 'border-b border-amber/20',
      )}
    >
      <SprocketRail />
      <div className="relative flex-1 flex flex-col justify-between min-w-0">
        <EdgeBar code={code} brand={brand} active={active} />
        <div className="relative flex-1 grid grid-cols-1 tablet:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] items-center gap-4 px-4 py-3.5 tablet:px-5 tablet:py-4 overflow-hidden min-w-0">
          <CornerBrackets className="w-3.5 h-3.5 border-silver/40 z-2" inset />
          <div className="flex flex-col gap-2 min-w-0">
            <h2
              id={`h-${id}`}
              className="font-display font-bold text-[clamp(1.25rem,2.1vw,1.65rem)] leading-[1.04] tracking-(--display-tracking) text-silver"
            >
              {heading}
            </h2>
            <p className="text-[clamp(0.86rem,1.2vw,0.95rem)] leading-[1.42] text-ink-muted m-0 max-w-[34ch]">
              {lede}
            </p>
          </div>
          <div className="relative min-w-0 overflow-visible">{children}</div>
        </div>
        <EdgeBar code={code} brand={active ? t('film.active') : 'OCULAR 135'} active={active} />
      </div>
      <SprocketRail />
    </article>
  )
})
