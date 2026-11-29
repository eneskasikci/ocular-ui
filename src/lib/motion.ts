/** Shared precision-instrument motion primitives for Ocular. */

export const EASE_OCULAR = [0.2, 0, 0, 1] as const
export const EASE_OUT = [0.16, 1, 0.3, 1] as const
export const EASE_BUTTER = [0.22, 1, 0.36, 1] as const

export const SPRING_DETENT = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.75 }
export const SPRING_LENS = { type: 'spring' as const, stiffness: 260, damping: 30, mass: 0.9 }
export const SPRING_SHEET = { type: 'spring' as const, visualDuration: 0.24, bounce: 0 }
