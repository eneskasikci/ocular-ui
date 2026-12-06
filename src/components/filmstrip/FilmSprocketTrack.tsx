import { memo } from 'react'
import { cn } from '../../lib/cn'

interface FilmSprocketTrackProps {
  /** Edge print label when rendering horizontal inter-frame strip divider. */
  code?: string
  /** Optional film brand code on right of divider. */
  brand?: string
  /** Highlights edge print in Rangefinder Amber when active. */
  active?: boolean
  /** Vertical celluloid sprocket column vs horizontal inter-frame divider bar. */
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

const SPROCKET_TILE_BG =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E` +
  `%3Crect x='7' y='9' width='14' height='10' rx='2' fill='%23050608' stroke='rgba(243,241,236,0.22)' stroke-width='1'/%3E` +
  `%3Cline x1='8' y1='20' x2='20' y2='20' stroke='rgba(243,241,236,0.14)' stroke-width='1'/%3E` +
  `%3C/svg%3E")`

/**
 * Photorealistic translucent amber-brown 35mm celluloid side sprocket rail
 * rendered with a single cached repeating SVG background (0 child DOM nodes),
 * or horizontal inter-frame edge bar.
 */
export const FilmSprocketTrack = memo(function FilmSprocketTrack({
  code = '',
  brand = 'OCULAR 135 · 400',
  active = false,
  orientation = 'vertical',
  className,
}: FilmSprocketTrackProps) {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn(
          'relative w-7 xs:w-8 shrink-0 select-none',
          'bg-[linear-gradient(90deg,rgba(68,36,14,0.92)_0%,rgba(34,18,7,0.96)_52%,rgba(22,13,6,0.98)_100%)]',
          'border-x border-amber/15',
          className,
        )}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-repeat-y bg-top"
          style={{ backgroundImage: SPROCKET_TILE_BG, backgroundSize: '28px 28px' }}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-4 py-1.5 select-none min-w-0',
        'bg-[linear-gradient(180deg,rgba(50,27,11,0.92)_0%,rgba(22,13,7,0.98)_100%)] border-y border-amber/15',
        'font-mono font-bold text-[11px] leading-none tracking-[0.16em] uppercase tabular-nums',
        className,
      )}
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
})
