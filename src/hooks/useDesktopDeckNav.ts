import type { RefObject } from 'react'
import { useCallback, useState, useSyncExternalStore } from 'react'
import { FRAME_CENTERS } from '../config'

export const DECK_STOPS = [
  'start',
  'stocks',
  'filmroll',
  'prohud',
  'darkroom',
  'privacy',
  'tiers',
  'download',
] as const

const DECK_INDEX_MAP: ReadonlyMap<string, number> = new Map(DECK_STOPS.map((id, i) => [id, i]))
const FILM_STOP_COUNT = FRAME_CENTERS.length // 0..5 use spring-driven instant scroll; 6..7 use smooth section scroll

export type GestureState =
  | { readonly phase: 'idle'; readonly accumDir: -1 | 0 | 1; readonly accumDelta: number }
  | { readonly phase: 'locked'; readonly dir: -1 | 1; readonly lockUntil: number; readonly peakDelta: number; readonly trailingMin: number; readonly surgeAccum: number; readonly holdAccum: number; readonly revAccum: number }

const IDLE: GestureState = { phase: 'idle', accumDir: 0, accumDelta: 0 }
const KEY_DIR: Record<string, -1 | 1> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }

export const getStepFromHash = (hash = typeof window !== 'undefined' ? window.location.hash : ''): number | null =>
  DECK_INDEX_MAP.get(hash.startsWith('#') ? hash.slice(1) : hash) ?? null

const clampStep = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(DECK_STOPS.length - 1, Math.round(n))) : 0)

const snapY = (top: number, behavior: ScrollBehavior) => {
  if (typeof window !== 'undefined' && Math.abs(top - window.scrollY) > 3) {
    window.scrollTo({ top, behavior })
  }
}

const syncHash = (step: number) => {
  if (typeof window === 'undefined') return
  const hash = step === 0 ? '' : `#${DECK_STOPS[step]}`
  if (window.location.hash !== hash) {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
  }
}

const measureStops = (stage: HTMLElement | null): number[] | null => {
  if (!stage) return null
  const stageTop = stage.getBoundingClientRect().top + window.scrollY
  const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight)
  const stops: number[] = FRAME_CENTERS.map((center) => Math.round(stageTop + scrollable * center))

  for (const id of ['tiers', 'download'] as const) {
    const el = document.getElementById(id)
    if (!el) return null
    stops.push(Math.round(el.getBoundingClientRect().top + window.scrollY))
  }
  return stops
}

const canScrollInside = (target: EventTarget | null, dir: -1 | 1): boolean => {
  const el = target instanceof Element ? target.closest<HTMLElement>('[data-deck-scroll]') : null
  return Boolean(el && el.scrollHeight > el.clientHeight && (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0))
}

function createDeckNavStore() {
  let step = getStepFromHash() ?? 0
  let stops: number[] | null = null
  let stageEl: HTMLElement | null = null
  let gesture: GestureState = IDLE
  let keyLockUntil = 0
  let lastEventTime = 0
  let lastAbsDelta = 0
  let lastStepTime = -Infinity
  let lastStepDir: -1 | 0 | 1 = 0
  const listeners = new Set<() => void>()

  const getStops = () => stops ?? (stops = measureStops(stageEl))

  const setStep = (next: number) => {
    if (next === step) return
    step = next
    for (const fn of listeners) fn()
  }

  const goToStep = (target: number) => {
    const prevStep = step
    const clamped = clampStep(target)
    gesture = IDLE
    syncHash(clamped)
    setStep(clamped)
    const s = getStops()
    const top = s?.[clamped] ?? clamped * (typeof window !== 'undefined' ? window.innerHeight : 0)
    const crossingSection = prevStep >= FILM_STOP_COUNT || clamped >= FILM_STOP_COUNT
    snapY(top, crossingSection ? 'smooth' : 'instant')
  }

  const stepAndLock = (dir: -1 | 1, now: number, absDelta: number) => {
    goToStep(step + dir)
    lastStepTime = now
    lastStepDir = dir
    gesture = { phase: 'locked', dir, lockUntil: now + 280, peakDelta: absDelta, trailingMin: Infinity, surgeAccum: 0, holdAccum: 0, revAccum: 0 }
  }

  const subscribe = (
    enabled: boolean,
    stageRef: RefObject<HTMLElement | null>,
    onStoreChange: () => void,
  ): (() => void) => {
    stageEl = stageRef.current
    listeners.add(onStoreChange)
    const onHashChange = () => {
      const next = getStepFromHash()
      if (next !== null) (enabled ? goToStep : setStep)(next)
    }
    window.addEventListener('hashchange', onHashChange)
    if (!enabled) {
      stops = null
      gesture = IDLE
      return () => {
        listeners.delete(onStoreChange)
        window.removeEventListener('hashchange', onHashChange)
      }
    }

    stops = measureStops(stageEl)
    if (step > 0 && stops) snapY(stops[step], 'instant')
    syncHash(step)

    let resizeRaf = 0
    const onResize = () => {
      if (resizeRaf) return
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0
        stops = measureStops(stageRef.current)
        if (stops && step < DECK_STOPS.length) snapY(stops[step], 'instant')
      })
    }

    const onScroll = () => {
      const s = getStops()
      if (!s) return
      let best = 0
      for (let i = 1; i < s.length; i += 1) {
        if (Math.abs(s[i] - window.scrollY) < Math.abs(s[best] - window.scrollY)) best = i
      }
      if (best !== step) {
        syncHash(best)
        setStep(best)
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      const dir: -1 | 0 | 1 = delta > 0 ? 1 : delta < 0 ? -1 : 0
      if (!dir || canScrollInside(e.target, dir)) return
      // Let user scroll naturally into the Footer below the last stop, and back up into #download
      if (step === DECK_STOPS.length - 1 && dir === 1) {
        if (gesture.phase === 'idle') gesture = IDLE
        return
      }
      if (step === DECK_STOPS.length - 1 && dir === -1 && window.scrollY > (getStops()?.[step] ?? 0) + 24) {
        return
      }
      if (step + dir < 0 || step + dir >= DECK_STOPS.length) {
        if (gesture.phase === 'idle') gesture = IDLE
        return
      }

      e.preventDefault()
      const now = performance.now()
      const absDelta = Math.abs(delta)
      const gap = now - lastEventTime
      const prevAbsDelta = lastAbsDelta
      lastEventTime = now
      lastAbsDelta = absDelta

      if (gesture.phase === 'locked' && gap >= 100) gesture = IDLE
      if (gesture.phase === 'idle') {
        if (now < lastStepTime + (dir === lastStepDir ? 180 : 120)) return
        const accumDelta = (gap >= 100 || gesture.accumDir !== dir ? 0 : gesture.accumDelta) + absDelta
        if (accumDelta >= 8) return stepAndLock(dir, now, absDelta)
        gesture = { phase: 'idle', accumDir: dir, accumDelta }
        return
      }
      if (dir !== gesture.dir) {
        if (now < lastStepTime + 120) return
        const revAccum = gesture.revAccum + absDelta
        if (revAccum >= 12) return stepAndLock(dir, now, absDelta)
        gesture = { ...gesture, revAccum }
        return
      }

      const isDiscrete = e.deltaMode !== 0 || (absDelta >= 48 && gap >= 50 && Math.abs(absDelta - prevAbsDelta) <= 2)
      if (isDiscrete && now >= gesture.lockUntil) return stepAndLock(dir, now, absDelta)

      const risePeak = now < gesture.lockUntil && absDelta > gesture.peakDelta && (gesture.trailingMin === Infinity || gesture.trailingMin >= gesture.peakDelta * 0.5)
      const peakDelta = risePeak ? absDelta : gesture.peakDelta
      const trailingMin = risePeak ? Infinity : now >= lastStepTime + 140 ? Math.min(gesture.trailingMin, absDelta) : gesture.trailingMin
      let { surgeAccum, holdAccum } = gesture
      if (now >= gesture.lockUntil) {
        if (absDelta > prevAbsDelta && now >= lastStepTime + 450) {
          holdAccum += absDelta
          if (holdAccum >= 120) return stepAndLock(dir, now, absDelta)
        }
        if (trailingMin < Infinity && absDelta >= trailingMin * 2 + 4) {
          surgeAccum += absDelta
          if (surgeAccum >= 12) return stepAndLock(dir, now, absDelta)
        } else if (absDelta <= trailingMin + 2) {
          surgeAccum = 0
        }
      }
      gesture = { ...gesture, peakDelta, trailingMin, surgeAccum, holdAccum, revAccum: 0 }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest('[role="slider"]'))) return
      if (e.key === ' ' && el && (el.tagName === 'BUTTON' || el.tagName === 'A')) return
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        return goToStep(e.key === 'Home' ? 0 : DECK_STOPS.length - 1)
      }
      const dir = KEY_DIR[e.key] ?? (e.key === ' ' ? (e.shiftKey ? -1 : 1) : 0)
      if (!dir || step + dir < 0 || step + dir >= DECK_STOPS.length) return
      e.preventDefault()
      const now = performance.now()
      if (!e.repeat || now >= keyLockUntil) {
        goToStep(step + dir)
        keyLockUntil = now + 220
      }
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      listeners.delete(onStoreChange)
      window.removeEventListener('hashchange', onHashChange)
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
    }
  }

  return { getSnapshot: () => step, goToStep, subscribe }
}

const getServerSnapshot = () => 0

export function useDesktopDeckNav({
  enabled,
  stageRef,
}: {
  enabled: boolean
  stageRef: RefObject<HTMLElement | null>
}) {
  const [store] = useState(createDeckNavStore)
  const subscribe = useCallback(
    (onChange: () => void) => store.subscribe(enabled, stageRef, onChange),
    [store, enabled, stageRef],
  )
  return {
    step: useSyncExternalStore(subscribe, store.getSnapshot, getServerSnapshot),
    goToStep: store.goToStep,
  }
}
