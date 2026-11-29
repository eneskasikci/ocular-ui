import type { ReactNode } from 'react'
import * as m from 'motion/react-m'
import { EASE_OCULAR } from '../lib/motion'

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div className={className} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 'some' }} transition={{ duration: 0.6, delay, ease: EASE_OCULAR }}>
      {children}
    </m.div>
  )
}
