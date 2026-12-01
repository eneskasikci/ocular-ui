import { memo } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import type { SceneId } from '../config'
import { VIEWFINDER_SIZES } from '../data/photos'
import { selectPhoto, useCameraStore } from '../hooks/useCameraState'
import { cn } from '../lib/cn'
import { EASE_OCULAR } from '../lib/motion'

const VEIL_BY_SCENE: Record<SceneId, string> = {
  top: 'bg-obsidian',
  camera: 'bg-[linear-gradient(180deg,rgba(8,9,11,0.58)_0%,rgba(8,9,11,0.42)_45%,rgba(8,9,11,0.74)_100%)]',
  recipes: 'bg-[linear-gradient(90deg,rgba(8,9,11,0.52)_0%,rgba(8,9,11,0.68)_42%,rgba(8,9,11,0.86)_100%)]',
  capture: 'bg-[linear-gradient(90deg,rgba(8,9,11,0.54)_0%,rgba(8,9,11,0.7)_42%,rgba(8,9,11,0.88)_100%)]',
  raw: 'bg-[linear-gradient(90deg,rgba(8,9,11,0.58)_0%,rgba(8,9,11,0.72)_42%,rgba(8,9,11,0.9)_100%)]',
  tiers: 'bg-[linear-gradient(180deg,rgba(8,9,11,0.82)_0%,rgba(38,41,48,0.44)_36%,rgba(122,28,46,0.38)_72%,rgba(8,9,11,0.92)_100%)]',
  download: 'bg-[linear-gradient(180deg,rgba(8,9,11,0.8)_0%,rgba(15,44,36,0.34)_40%,rgba(122,28,46,0.38)_76%,rgba(8,9,11,0.94)_100%)]',
}

export const Backdrop = memo(function Backdrop({ scene }: { scene: SceneId }) {
  const photo = useCameraStore(selectPhoto)
  const isHero = scene === 'top'
  const isBreather = scene === 'tiers' || scene === 'download'

  return (
    <>
      <div className="fixed inset-0 -z-3 bg-obsidian overflow-hidden [contain:strict]" aria-hidden="true">
        {!isHero && (
          <div className="absolute inset-0 reduced-transparency:hidden">
            <AnimatePresence initial={false}>
              <m.div
                key={photo.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: EASE_OCULAR }}
                className="absolute inset-0 overflow-hidden"
              >
                <picture>
                  <source type="image/avif" srcSet={photo.avifSrcSet} sizes={VIEWFINDER_SIZES} />
                  <img
                    src={photo.src}
                    srcSet={photo.webpSrcSet}
                    sizes={VIEWFINDER_SIZES}
                    alt=""
                    decoding="async"
                    className={cn(
                      'absolute inset-0 w-full h-full object-cover select-none blur-[24px] brightness-[0.42] saturate-[0.88] transition-transform duration-700 ease-ocular motion-reduce:transition-none',
                      isBreather ? 'scale-[1.14]' : 'scale-x-[1.42] scale-y-[1.08]',
                    )}
                    style={{ objectPosition: photo.objectPosition }}
                  />
                </picture>
              </m.div>
            </AnimatePresence>
            {!isBreather && <div className="absolute inset-0 fractal-ribs opacity-90" />}
          </div>
        )}
      </div>
      <div
        className={cn(
          'fixed inset-0 -z-2 pointer-events-none transition-colors duration-500 ease-ocular reduced-transparency:bg-obsidian reduced-transparency:bg-none',
          VEIL_BY_SCENE[scene],
        )}
        aria-hidden="true"
      />
      <div className="fixed inset-0 -z-1 pointer-events-none opacity-[0.06] mix-blend-overlay bg-grain reduced-transparency:hidden" aria-hidden="true" />
    </>
  )
})
