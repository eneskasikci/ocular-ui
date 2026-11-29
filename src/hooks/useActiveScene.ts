import { useCallback, useState, useSyncExternalStore } from 'react'
import { RAW_SCENE_INDEX, SCENE_INDEX_MAP, SCENES } from '../config'
import { useCameraStore } from './useCameraState'

const getServerSnapshot = () => 0

function createActiveSceneStore() {
  let active = 0
  return {
    getSnapshot: () => active,
    subscribe: (enabled: boolean, onStoreChange: () => void): (() => void) => {
      if (!enabled) {
        if (active !== 0) active = 0
        return () => {}
      }
      useCameraStore.getState().setRawScene(active === RAW_SCENE_INDEX)
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue
            const i = SCENE_INDEX_MAP.get(e.target.id)
            if (i !== undefined && i !== active) {
              active = i
              useCameraStore.getState().setRawScene(i === RAW_SCENE_INDEX)
              onStoreChange()
            }
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      )
      for (const s of SCENES) {
        const el = document.getElementById(s.id)
        if (el) io.observe(el)
      }
      return () => io.disconnect()
    },
  }
}

/** Index of the scene crossing the middle of the viewport. */
export function useActiveScene(enabled: boolean): number {
  const [store] = useState(createActiveSceneStore)
  const subscribe = useCallback((onChange: () => void) => store.subscribe(enabled, onChange), [store, enabled])
  return useSyncExternalStore(subscribe, store.getSnapshot, getServerSnapshot)
}
