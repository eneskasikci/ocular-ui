import { useCallback, useState, useSyncExternalStore } from 'react'
import { RAW_SCENE_INDEX, SCENE_INDEX_MAP, SCENES } from '../config'
import { useCameraStore } from './useCameraState'

const COOLDOWN_MS = 280
const IDLE_MS = 100
const MIN_GAP_MS = 180
const REV_MS = 120
const DECAY_MS = 140
const STOP_EPS = 3

export type GestureState =
  | { readonly phase: 'idle'; readonly accumDir: -1 | 0 | 1; readonly accumDelta: number }
  | {
      readonly phase: 'locked'
      readonly dir: -1 | 1
      readonly lockUntil: number
      readonly peakDelta: number
      readonly trailingMin: number
      readonly surgeAccum: number
      readonly holdAccum: number
      readonly revAccum: number
    }

const IDLE: GestureState = { phase: 'idle', accumDir: 0, accumDelta: 0 }

export const getStepFromHash = (hash = typeof window !== 'undefined' ? window.location.hash : ''): number | null =>
  SCENE_INDEX_MAP.get(hash.startsWith('#') ? hash.slice(1) : hash) ?? null

const clampStep = (target: number) =>
  Number.isFinite(target) ? Math.max(0, Math.min(SCENES.length - 1, Math.round(target))) : 0

const syncHash = (step: number) => {
  if (typeof window === 'undefined') return
  const hash = step === 0 ? '' : `#${SCENES[step].id}`
  if (window.location.hash !== hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
}

const snapY = (top: number) => {
  if (typeof window !== 'undefined' && Math.abs(top - window.scrollY) > STOP_EPS) window.scrollTo({ top, behavior: 'instant' })
}

function measureStops(): number[] | null {
  const tops: number[] = []
  for (const s of SCENES) {
    const el = document.getElementById(s.id)
    if (!el) return null
    tops.push(el.getBoundingClientRect().top + window.scrollY)
  }
  return tops
}

/** O(1) check against `[data-deck-scroll]` containers — zero `getComputedStyle` on 120Hz wheel. */
function canScrollInside(target: EventTarget | null, dir: -1 | 1): boolean {
  const el = target instanceof Element ? target.closest<HTMLElement>('[data-deck-scroll]') : null
  if (!el || el.scrollHeight <= el.clientHeight) return false
  return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
}

function createDeckNavStore() {
  let step = getStepFromHash() ?? 0
  let stops: number[] | null = null
  let gesture: GestureState = IDLE
  let keyLockUntil = 0
  let lastEventTime = 0
  let lastAbsDelta = 0
  let lastStepTime = -Infinity
  let lastStepDir: -1 | 0 | 1 = 0
  const listeners = new Set<() => void>()

  const setStep = (next: number) => {
    if (next === step) return
    step = next
    useCameraStore.getState().setRawScene(step === RAW_SCENE_INDEX)
    for (const fn of listeners) fn()
  }

  const getStops = () => stops ?? (stops = measureStops())

  const goToStep = (target: number) => {
    const clamped = clampStep(target)
    gesture = IDLE
    syncHash(clamped)
    setStep(clamped)
    snapY(getStops()?.[clamped] ?? clamped * (typeof window !== 'undefined' ? window.innerHeight : 0))
  }

  const stepAndLock = (dir: -1 | 1, now: number, absDelta: number) => {
    if (document.activeElement instanceof HTMLElement && document.activeElement.classList.contains('feature-tab')) {
      document.activeElement.blur()
    }
    goToStep(step + dir)
    lastStepTime = now
    lastStepDir = dir
    gesture = { phase: 'locked', dir, lockUntil: now + COOLDOWN_MS, peakDelta: absDelta, trailingMin: Infinity, surgeAccum: 0, holdAccum: 0, revAccum: 0 }
  }

  const subscribe = (enabled: boolean, onStoreChange: () => void): (() => void) => {
    listeners.add(onStoreChange)
    const onHashChange = () => { const next = getStepFromHash(); if (next !== null) (enabled ? goToStep : setStep)(next) }
    window.addEventListener('hashchange', onHashChange)
    if (!enabled) {
      stops = null
      gesture = IDLE
      return () => { listeners.delete(onStoreChange); window.removeEventListener('hashchange', onHashChange) }
    }

    stops = measureStops()
    useCameraStore.getState().setRawScene(step === RAW_SCENE_INDEX)
    if (step > 0 && stops) snapY(stops[step])
    syncHash(step)

    let resizeRaf = 0
    const onResize = () => {
      if (resizeRaf) return
      resizeRaf = window.requestAnimationFrame(() => { resizeRaf = 0; stops = measureStops(); if (stops) snapY(stops[step]) })
    }

    const onScroll = () => {
      const s = getStops()
      if (!s) return
      const y = window.scrollY
      let best = 0
      for (let i = 1; i < s.length; i++) if (Math.abs(s[i] - y) < Math.abs(s[best] - y)) best = i
      if (best !== step) { syncHash(best); setStep(best) }
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      const dir: -1 | 0 | 1 = delta > 0 ? 1 : delta < 0 ? -1 : 0
      if (!dir || canScrollInside(e.target, dir)) return
      if (step + dir < 0 || step + dir >= SCENES.length) { if (gesture.phase === 'idle') gesture = IDLE; return }

      e.preventDefault()
      const now = performance.now()
      const absDelta = Math.abs(delta)
      const gap = now - lastEventTime
      const prevAbsDelta = lastAbsDelta
      lastEventTime = now
      lastAbsDelta = absDelta

      if (gesture.phase === 'locked' && gap >= IDLE_MS) gesture = IDLE

      if (gesture.phase === 'locked') {
        if (dir === gesture.dir) {
          const isDiscrete = e.deltaMode !== 0 || (absDelta >= 48 && gap >= 50 && Math.abs(absDelta - prevAbsDelta) <= 2)
          if (isDiscrete && now >= gesture.lockUntil) return stepAndLock(dir, now, absDelta)

          let { peakDelta, trailingMin, surgeAccum, holdAccum } = gesture
          if (now < gesture.lockUntil && absDelta > peakDelta && (trailingMin === Infinity || trailingMin >= peakDelta * 0.5)) {
            peakDelta = absDelta; trailingMin = Infinity
          } else if (now >= lastStepTime + DECAY_MS) {
            trailingMin = Math.min(trailingMin, absDelta)
          }

          if (now >= gesture.lockUntil) {
            holdAccum += absDelta
            if (holdAccum >= 160) return stepAndLock(dir, now, absDelta)
            if (trailingMin < Infinity) {
              if (absDelta >= trailingMin * 2 + 4) {
                surgeAccum += absDelta
                if (surgeAccum >= 12) return stepAndLock(dir, now, absDelta)
              } else if (absDelta <= trailingMin + 2) surgeAccum = 0
            }
          }
          gesture = { ...gesture, peakDelta, trailingMin, surgeAccum, holdAccum, revAccum: 0 }
          return
        }
        if (now < lastStepTime + REV_MS) return
        const revAccum = gesture.revAccum + absDelta
        if (revAccum >= 12) return stepAndLock(dir, now, absDelta)
        gesture = { ...gesture, revAccum }
        return
      }

      if (now < lastStepTime + (dir === lastStepDir ? MIN_GAP_MS : REV_MS)) return
      const accumDelta = (gap >= IDLE_MS || gesture.accumDir !== dir ? 0 : gesture.accumDelta) + absDelta
      if (accumDelta >= 8) return stepAndLock(dir, now, absDelta)
      gesture = { phase: 'idle', accumDir: dir, accumDelta }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest('[role="slider"]'))) return
      if (e.key === ' ' && el && (el.tagName === 'BUTTON' || el.tagName === 'A')) return
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); return goToStep(e.key === 'Home' ? 0 : SCENES.length - 1) }
      const dir: -1 | 0 | 1 =
        e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1
          : e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -1 : 0
      if (!dir || step + dir < 0 || step + dir >= SCENES.length) return
      e.preventDefault()
      const now = performance.now()
      if (!e.repeat || now >= keyLockUntil) { goToStep(step + dir); keyLockUntil = now + 220 }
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

export function useDesktopDeckNav({ enabled }: { enabled: boolean }) {
  const [store] = useState(createDeckNavStore)
  const subscribe = useCallback((onChange: () => void) => store.subscribe(enabled, onChange), [store, enabled])
  const step = useSyncExternalStore(subscribe, store.getSnapshot, getServerSnapshot)
  return { step, goToStep: store.goToStep }
}
