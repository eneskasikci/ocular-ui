import type { SVGProps } from 'react'
import { cn } from '../lib/cn'

const TICKS = Array.from({ length: 15 }, (_, i) => {
  const rad = ((i + 1) * Math.PI) / 8
  const [s, c] = [Math.sin(rad), Math.cos(rad)]
  return [(16 + 14.4 * s).toFixed(2), (16 - 14.4 * c).toFixed(2), (16 + 11.52 * s).toFixed(2), (16 - 11.52 * c).toFixed(2)] as const
})

export function MeniscusMark({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" className={cn('block overflow-visible', className)} aria-hidden="true" focusable="false" {...rest}>
      <g stroke="#f3f1ec" strokeWidth="2.05" strokeLinecap="round">
        {TICKS.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
      </g>
      <polygon points="13.12,1.28 18.88,1.28 16,5.76" fill="#e8832a" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#f3f1ec" strokeWidth="2.72" />
      <circle cx="16" cy="16" r="2.56" fill="#f3f1ec" fillOpacity="0.45" />
    </svg>
  )
}
