import { memo, type CSSProperties } from 'react'
import { AnimatePresence, useIsPresent } from 'motion/react'
import * as m from 'motion/react-m'
import type { BackdropId } from '../config'
import { OCULAR_GRADIENT_BASE, OCULAR_GRADIENT_BLOBS } from '../generated/ocularSpec'
import { cn } from '../lib/cn'
import { EASE_OCULAR } from '../lib/motion'

type BlobSpec = { readonly x: string; readonly y: string; readonly w: string; readonly r?: string; readonly sx?: number; readonly sy?: number; readonly fill: string; readonly ember?: boolean }

function BackdropLayer({ active, still }: { active: BackdropId; still: boolean }) {
  const isPresent = useIsPresent()
  return (
    <m.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: EASE_OCULAR }}
      className={cn('backdrop-layer is-active absolute inset-0 overflow-hidden [contain:strict]', (still || !isPresent) && 'is-still')}
      style={{ background: OCULAR_GRADIENT_BASE[active] }}
    >
      <div className="backdrop-drift absolute inset-0">
        {(OCULAR_GRADIENT_BLOBS[active] as readonly BlobSpec[]).map((b, i) => (
          <div key={i} className={cn('backdrop-blob', b.ember && 'backdrop-blob--ember')} style={{ '--x': b.x, '--y': b.y, '--w': b.w } as CSSProperties}>
            <div className="backdrop-blob-shape" style={{ background: b.fill, '--r': b.r ?? '0deg', '--sx': b.sx ?? 1, '--sy': b.sy ?? 1 } as CSSProperties} />
          </div>
        ))}
      </div>
    </m.div>
  )
}

export const Backdrop = memo(function Backdrop({ active, still = false }: { active: BackdropId; still?: boolean }) {
  return (
    <>
      <div className="fixed inset-0 -z-3 bg-obsidian overflow-hidden [contain:strict]" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 -bottom-[10vh]">
          <AnimatePresence initial={false}><BackdropLayer key={active} active={active} still={still} /></AnimatePresence>
        </div>
      </div>
      <div className="fixed inset-0 -z-2 pointer-events-none bg-[linear-gradient(180deg,rgba(11,12,14,.42),rgba(11,12,14,.3)_45%,rgba(11,12,14,.55))]" aria-hidden="true" />
      <div className="fixed inset-0 -z-1 pointer-events-none opacity-[0.045] bg-grain" aria-hidden="true" />
    </>
  )
})
