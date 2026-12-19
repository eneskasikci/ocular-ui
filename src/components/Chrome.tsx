import type { SVGProps } from 'react'
import { APP_STORE_URL, cn } from '../config'
import { useI18n } from '../i18n'
import * as m from 'motion/react-m'
const CORNERS = [
  'top-0 left-0 border-t border-l',
  'top-0 right-0 border-t border-r',
  'bottom-0 left-0 border-b border-l',
  'bottom-0 right-0 border-b border-r',
] as const
const TICKS = Array.from({ length: 15 }, (_, i) => {
  const rad = ((i + 1) * Math.PI) / 8,
    [s, c] = [Math.sin(rad), Math.cos(rad)]
  return [
    (16 + 14.4 * s).toFixed(2),
    (16 - 14.4 * c).toFixed(2),
    (16 + 11.52 * s).toFixed(2),
    (16 - 11.52 * c).toFixed(2),
  ] as const
})

export function CornerBrackets({ className, inset = false }: { className: string; inset?: boolean }) {
  return (
    <div className={cn('pointer-events-none absolute', inset ? 'inset-2' : 'inset-0')} aria-hidden="true">
      {CORNERS.map((pos) => (
        <span key={pos} className={cn('absolute', pos, className)} />
      ))}
    </div>
  )
}

export function MeniscusMark({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn('block overflow-visible', className)}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <g stroke="#f3f1ec" strokeWidth="2.05" strokeLinecap="round">
        {TICKS.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      <polygon points="13.12,1.28 18.88,1.28 16,5.76" fill="#e8832a" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#f3f1ec" strokeWidth="2.72" />
      <circle cx="16" cy="16" r="2.56" fill="#f3f1ec" fillOpacity="0.45" />
    </svg>
  )
}

export function GetItButton({
  size = 'default',
  className,
}: {
  size?: 'default' | 'compact'
  className?: string
}) {
  const { t } = useI18n(),
    compact = size === 'compact'
  return (
    <m.a
      href={APP_STORE_URL}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.75 }}
      className={cn(
        'group inline-flex items-center justify-center rounded-full bg-silver text-obsidian border border-silver/80 no-underline font-body font-bold leading-none whitespace-nowrap cursor-pointer transition-[background-color,border-color,color,opacity] duration-180 ease-ocular hover:bg-white hover:border-amber active:opacity-90',
        compact
          ? 'min-h-10 px-4 text-[0.86rem] gap-2'
          : 'min-h-[50px] px-4 xs:px-6 text-[clamp(0.82rem,3.8vw,0.98rem)] max-xs:whitespace-normal text-center gap-2.5',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        className="text-obsidian shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
        />
      </svg>
      <span>{compact ? t('cta.getApp') : t('cta.downloadAppStore')}</span>
      <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />
    </m.a>
  )
}
