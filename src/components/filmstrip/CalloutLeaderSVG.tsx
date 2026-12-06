import * as m from 'motion/react-m'

export interface CalloutLeaderProps {
  /** Normalized point [x, y] in 0..1 on the target image box. */
  point: readonly [number, number]
  /** Normalized elbow & label anchor [x, y] in 0..1 inside the 1000×1000 overlay box. */
  elbow: readonly [number, number]
  /** Human-readable mono tag rendered next to the leader tip. */
  label: string
  /** Alignment of the label relative to the elbow end. */
  align?: 'left' | 'right'
  /** Active state triggers pathLength draw. */
  active: boolean
  /** Static rendering when user prefers reduced motion. */
  reducedMotion: boolean
}

const CALLOUT_EASE = [0.22, 0.8, 0.24, 1] as const

/**
 * Animated leader line + mathematically round HTML target beacon pointing from
 * an active UI element in a real iOS capture to an external Rangefinder Amber label.
 */
export function CalloutLeaderSVG({
  point,
  elbow,
  label,
  align = 'right',
  active,
  reducedMotion,
}: CalloutLeaderProps) {
  const px = Math.round(point[0] * 1000)
  const py = Math.round(point[1] * 1000)
  const ex = Math.round(elbow[0] * 1000)
  const ey = Math.round(elbow[1] * 1000)
  const tipX = align === 'right' ? Math.min(980, ex + 90) : Math.max(20, ex - 90)
  const d = `M ${px} ${py} L ${ex} ${ey} L ${tipX} ${ey}`
  const shown = reducedMotion || active

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="w-full h-full overflow-visible">
        {reducedMotion ? (
          <path
            d={d}
            fill="none"
            stroke="#E8832A"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <m.path
            d={d}
            fill="none"
            stroke="#E8832A"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0.2 }}
            transition={{ duration: 0.45, ease: CALLOUT_EASE }}
          />
        )}
      </svg>

      {/* True 1:1 round HTML target ring + core dot (never stretched by SVG aspect ratio) */}
      <span
        className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 rounded-full border-[1.5px] border-amber bg-amber/20"
        style={{
          left: `${(point[0] * 100).toFixed(2)}%`,
          top: `${(point[1] * 100).toFixed(2)}%`,
          opacity: shown ? 1 : 0.35,
          transition: reducedMotion ? 'none' : 'opacity 240ms cubic-bezier(0.22, 0.8, 0.24, 1)',
        }}
      >
        <span className="w-2 h-2 rounded-full bg-amber shadow-[0_0_8px_rgba(232,131,42,0.8)]" />
      </span>

      <div
        className="absolute font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-amber whitespace-nowrap px-2 py-1 rounded-[3px] bg-obsidian/92 border border-amber/45 shadow-md"
        style={{
          top: `${(elbow[1] * 100).toFixed(1)}%`,
          left: align === 'right' ? `${(Math.min(0.98, elbow[0] + 0.02) * 100).toFixed(1)}%` : undefined,
          right: align === 'left' ? `${((1 - Math.max(0.02, elbow[0] - 0.02)) * 100).toFixed(1)}%` : undefined,
          transform: 'translateY(-115%)',
          opacity: shown ? 1 : 0,
          transition: reducedMotion ? 'none' : 'opacity 280ms cubic-bezier(0.22, 0.8, 0.24, 1) 120ms',
        }}
      >
        {label}
      </div>
    </div>
  )
}
