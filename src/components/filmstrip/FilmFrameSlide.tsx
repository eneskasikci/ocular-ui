import type { ReactNode } from 'react'
import { memo } from 'react'
import { cn } from '../../lib/cn'
import { FilmSprocketTrack } from './FilmSprocketTrack'

interface FilmFrameSlideProps {
  id: string
  headingId: string
  code: string
  brand?: string
  heading: string
  lede: string
  active: boolean
  isLast?: boolean
  isDesktop: boolean
  children: ReactNode
}

const BRACKET = 'pointer-events-none absolute w-3.5 h-3.5 border-silver/40 z-2'

/**
 * Physical 35mm exposure frame along the continuous Ocular celluloid strip.
 * Matches the canister velvet mouth width (`--strip-w`) and joins flush head-to-tail
 * with neighboring frames so the entire strip unrolls downward as one unbroken ribbon.
 */
export const FilmFrameSlide = memo(function FilmFrameSlide({
  id,
  headingId,
  code,
  brand,
  heading,
  lede,
  active,
  isLast = false,
  isDesktop,
  children,
}: FilmFrameSlideProps) {
  return (
    <article
      id={id}
      aria-labelledby={headingId}
      className={cn(
        'relative flex items-stretch overflow-hidden border-x border-amber/22',
        'bg-[linear-gradient(155deg,#1d1610_0%,#120e0a_52%,#0d0a08_100%)]',
        isDesktop ? 'w-full h-[min(51svh,460px)]' : 'w-full',
        isLast ? 'rounded-b-[6px]' : 'border-b border-amber/20',
      )}
    >
      <FilmSprocketTrack orientation="vertical" />

      <div className="relative flex-1 flex flex-col justify-between min-w-0">
        <FilmSprocketTrack orientation="horizontal" code={code} brand={brand} active={active} />

        <div className="relative flex-1 grid grid-cols-1 tablet:grid-cols-[minmax(190px,0.82fr)_minmax(240px,1.18fr)] items-center gap-4 px-4 py-3.5 tablet:px-5 tablet:py-4 overflow-hidden min-w-0">
          <span className={`${BRACKET} top-2 left-2 border-t border-l`} aria-hidden="true" />
          <span className={`${BRACKET} top-2 right-2 border-t border-r`} aria-hidden="true" />
          <span className={`${BRACKET} bottom-2 left-2 border-b border-l`} aria-hidden="true" />
          <span className={`${BRACKET} bottom-2 right-2 border-b border-r`} aria-hidden="true" />

          <div className="flex flex-col gap-2 min-w-0">
            <h2
              id={headingId}
              className="font-display font-bold text-[clamp(1.25rem,2.1vw,1.65rem)] leading-[1.04] tracking-(--display-tracking) text-silver"
            >
              {heading}
            </h2>
            <p className="text-[clamp(0.86rem,1.2vw,0.95rem)] leading-[1.42] text-ink-muted m-0 max-w-[34ch]">
              {lede}
            </p>
          </div>

          <div className="relative min-w-0 overflow-visible">
            {children}
          </div>
        </div>

        <FilmSprocketTrack
          orientation="horizontal"
          code={code}
          brand={active ? 'ACTIVE FRAME' : 'OCULAR 135'}
          active={active}
        />
      </div>

      <FilmSprocketTrack orientation="vertical" />
    </article>
  )
})
