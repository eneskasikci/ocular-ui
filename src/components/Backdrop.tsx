import { memo } from 'react'

/**
 * Lightweight Obsidian canvas + subtle burgundy optical ambient glow.
 * Zero scroll-driven filter/blur repaints.
 */
export const Backdrop = memo(function Backdrop() {
  return (
    <>
      <div className="fixed inset-0 -z-3 bg-obsidian [contain:strict]" aria-hidden="true" />
      <div
        className="fixed inset-0 -z-2 pointer-events-none bg-[radial-gradient(80%_60%_at_50%_15%,rgba(122,28,46,0.16),rgba(8,9,11,0)_68%)] reduced-transparency:hidden"
        aria-hidden="true"
      />
    </>
  )
})
