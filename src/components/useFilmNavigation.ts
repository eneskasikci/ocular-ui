import { useRef, useCallback, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from 'motion/react'
import { SCENES, FRAME_CENTERS } from '../config'
const desktopMql =
  typeof window !== 'undefined' ? window.matchMedia('(min-width: 1100px) and (min-height: 850px)') : null
const subscribeDesktop = (cb: () => void) => {
  desktopMql?.addEventListener('change', cb)
  return () => desktopMql?.removeEventListener('change', cb)
}
const getDesktopSnapshot = () => desktopMql?.matches ?? false

const PAGE_IDS = [...SCENES.map((s) => s.id), 'tiers', 'download'] as const
const PAGE_INDEX = new Map<string, number>(PAGE_IDS.map((id, i) => [id, i]))
const syncHash = (idx: number) => {
  const hash = idx === 0 ? '' : `#${PAGE_IDS[idx]}`
  if (window.location.hash !== hash)
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
}
export function useFilmNavigation() {
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, () => false)
  const reduce = Boolean(useReducedMotion()),
    interactive3d = isDesktop && !reduce
  const [activeFrame, setActiveFrame] = useState(0),
    stageRef = useRef<HTMLElement | null>(null)
  const bindPageObserver = useCallback(
    (mainEl: HTMLElement | null) => {
      if (!mainEl) return
      const target = window.location.hash.slice(1)
      const initIdx = PAGE_INDEX.get(target)
      if (initIdx !== undefined && (!interactive3d || initIdx >= FRAME_CENTERS.length)) {
        document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
      } else if (interactive3d && stageRef.current) {
        if (initIdx !== undefined && initIdx > 0 && initIdx < FRAME_CENTERS.length) {
          const s = stageRef.current
          window.scrollTo({
            top:
              s.getBoundingClientRect().top +
              window.scrollY +
              Math.max(1, s.offsetHeight - window.innerHeight) * FRAME_CENTERS[initIdx],
            behavior: 'instant',
          })
        }
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue
            const el = e.target as HTMLElement
            const idx = PAGE_INDEX.get(el.dataset.page ?? el.id)
            if (idx !== undefined) {
              setActiveFrame(idx)
              syncHash(idx)
            }
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      )
      const sel = interactive3d ? '[data-page], #tiers, #download' : PAGE_IDS.map((id) => `#${id}`).join(', ')
      mainEl.querySelectorAll<HTMLElement>(sel).forEach((node) => io.observe(node))
      return () => io.disconnect()
    },
    [interactive3d],
  )

  const onJumpFrame = useCallback(
    (index: number) => {
      const idx = Math.max(0, Math.min(SCENES.length - 1, index))
      if (interactive3d && stageRef.current) {
        const s = stageRef.current
        window.scrollTo({
          top:
            s.getBoundingClientRect().top +
            window.scrollY +
            Math.max(1, s.offsetHeight - window.innerHeight) * FRAME_CENTERS[idx],
          behavior: 'instant',
        })
      } else
        document
          .getElementById(SCENES[idx].id)
          ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      setActiveFrame(idx)
      syncHash(idx)
    },
    [interactive3d, reduce],
  )
  const onExplore = useCallback(() => onJumpFrame(1), [onJumpFrame])

  return { activeFrame, stageRef, interactive3d, reduce, bindPageObserver, onJumpFrame, onExplore }
}
