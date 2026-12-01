import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { useScroll, useSpring, useTransform, useWillChange } from 'motion/react'
import * as m from 'motion/react-m'
import { Tabs } from 'radix-ui'
import { SCENES } from '../../config'
import { useI18n } from '../../i18n'
import { SPRING_DETENT, SPRING_SHEET } from '../../lib/motion'
import { Footer } from '../Footer'
import { HeroSlideshow } from '../HeroSlideshow'
import { CapturePanel } from '../panels/CapturePanel'
import { RawPanel } from '../panels/RawPanel'
import { RecipesPanel } from '../panels/RecipesPanel'
import { CameraPhone } from '../phone/CameraPhone'
import { PrivacyStage } from './Privacy'
import { HudLayoutSwitch, PhotoStepper } from './SimControls'
import { TiersStage } from './Tiers'

const MAX_STEP = SCENES.length - 1
const FEATURE_TABS = [
  { id: 'recipes', step: 2, num: '01', Panel: RecipesPanel },
  { id: 'capture', step: 3, num: '02', Panel: CapturePanel },
  { id: 'raw', step: 4, num: '03', Panel: RawPanel },
] as const

const DEFAULT_VP = { w: 1280, h: 800 }
let cachedVp = typeof window !== 'undefined' ? { w: window.innerWidth, h: window.innerHeight } : DEFAULT_VP
const getVp = () => {
  if (typeof window !== 'undefined' && (cachedVp.w !== window.innerWidth || cachedVp.h !== window.innerHeight)) {
    cachedVp = { w: window.innerWidth, h: window.innerHeight }
  }
  return cachedVp
}
const subVp = (cb: () => void) => {
  let raf = 0
  const onResize = () => { if (!raf) raf = window.requestAnimationFrame(() => { raf = 0; cb() }) }
  window.addEventListener('resize', onResize, { passive: true })
  return () => { if (raf) window.cancelAnimationFrame(raf); window.removeEventListener('resize', onResize) }
}
const stageAttrs = (visible: boolean) => ({ 'aria-hidden': !visible, inert: !visible || undefined })

export function DesktopDeck({ step, goToStep }: { step: number; goToStep: (target: number) => void }) {
  const { t } = useI18n()
  const stageRef = useRef<HTMLDivElement>(null)
  const vp = useSyncExternalStore(subVp, getVp, () => DEFAULT_VP)
  const k = Math.min(1.16, Math.max(0.92, 0.94 + Math.max(0, Math.min(vp.w / 1440, vp.h / 900) - 1) * 0.28))
  const innerW = Math.min(vp.w / k, 1160)
  const settledScale = Math.min(k * 0.94, Math.max(0.76, (vp.h - 148) / 645))
  const settledLeftX = (-innerW / 2 + (vp.w >= 720 ? 32 : 16) + 158) * k
  const giantScale = Math.min(5.2, Math.max(2.2, (vp.w - 28) / 308))
  const giantY = 76 + 322.5 * giantScale - (vp.h / 2 + 22)

  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.9 })
  const progress = useTransform(smooth, [0, 1], [0, MAX_STEP])
  const initStep = useRef(step)
  useLayoutEffect(() => { smooth.jump(initStep.current / MAX_STEP) }, [smooth])

  const heroWillChange = useWillChange()
  const phoneWillChange = useWillChange()
  const heroY = useTransform(progress, [0, 1], ['0%', '-100%'])
  const heroVis = useTransform(progress, (v) => (v < 1.01 ? 'visible' : 'hidden'))
  const phoneX = useTransform(progress, [0, 1, 2, MAX_STEP], [0, 0, settledLeftX, settledLeftX])
  const phoneY = useTransform(progress, [0, 1, 2, MAX_STEP], [giantY, giantY, 0, 0])
  const phoneScale = useTransform(progress, [0, 1, 2, MAX_STEP], [giantScale, giantScale, settledScale, settledScale])
  const phoneOpacity = useTransform(progress, [0, 4, 4.75, MAX_STEP], [1, 1, 0, 0])
  const featureX = useTransform(progress, [0, 1.15, 2, MAX_STEP], [56, 56, 0, 0])
  const featureOpacity = useTransform(progress, [0, 1.15, 1.9, 4, 4.7, MAX_STEP], [0, 0, 1, 1, 0, 0])
  const tiersOpacity = useTransform(progress, [0, 4.25, 4.95, 5.05, 5.7, MAX_STEP], [0, 0, 1, 1, 0, 0])
  const tiersY = useTransform(progress, [4.25, 4.95, 5.05, 5.7], [24, 0, 0, -24])
  const tiersVis = useTransform(tiersOpacity, (v) => (v > 0.001 ? 'visible' : 'hidden'))
  const privacyOpacity = useTransform(progress, [0, 5.25, 5.95, MAX_STEP], [0, 0, 1, 1])
  const privacyY = useTransform(progress, [5.25, 5.95], [24, 0])
  const privacyVis = useTransform(privacyOpacity, (v) => (v > 0.001 ? 'visible' : 'hidden'))

  const enterCamera = useCallback(() => goToStep(1), [goToStep])
  const isHero = step === 0
  const phoneVis = step >= 1 && step <= 4
  const featVis = step >= 2 && step <= 4
  const activeFeature = step <= 2 ? 'recipes' : step === 3 ? 'capture' : 'raw'
  const activeTabIdx = activeFeature === 'recipes' ? 0 : activeFeature === 'capture' ? 1 : 2
  const scaleStyle = k === 1 ? undefined : `scale(${k})`

  return (
    <div ref={stageRef} className="desktop-deck-runway relative w-full">
      <div className="absolute inset-0 pointer-events-none">
        <div className="desktop-deck sticky top-0 h-svh w-full overflow-hidden flex items-center justify-center pointer-events-auto">
          <m.div className="absolute inset-0 z-30 bg-obsidian" style={{ y: heroY, visibility: heroVis, willChange: heroWillChange, pointerEvents: isHero ? 'auto' : 'none' }} {...stageAttrs(isHero)}>
            <HeroSlideshow paused={!isHero} onExplore={enterCamera} />
          </m.div>
          <m.div className="absolute inset-0 z-20 pointer-events-none" style={{ opacity: phoneOpacity }} {...stageAttrs(phoneVis)}>
            <m.div className="phone-carrier absolute left-1/2 top-[calc(50%+22px)] w-[308px] h-[645px] -ml-[154px] -mt-[322.5px] z-20 origin-center" style={{ x: phoneX, y: phoneY, scale: phoneScale, willChange: phoneWillChange, pointerEvents: phoneVis ? 'auto' : 'none' }}>
              <CameraPhone progress={progress} isGiantMode={step === 1} />
            </m.div>
          </m.div>
          <div style={{ width: innerW, transform: scaleStyle }} className="relative z-22 shrink-0 origin-center px-[var(--gutter)] pt-[calc(var(--header)-10px)] grid grid-cols-[316px_minmax(0,1fr)] gap-x-[clamp(56px,6.5vw,108px)] items-center pointer-events-none">
            <div aria-hidden="true" />
            <m.div className="feature-column" style={{ x: featureX, opacity: featureOpacity, pointerEvents: featVis ? 'auto' : 'none' }} {...stageAttrs(featVis)}>
              <Tabs.Root value={activeFeature} onValueChange={(v) => { const tab = FEATURE_TABS.find((x) => x.id === v); if (tab) goToStep(tab.step) }} className="flex flex-col gap-3.5 min-w-0">
                <div className="flex flex-col gap-2 max-w-[520px]">
                  <Tabs.List aria-label={t('a11y.cameraFeatures')} className="ocular-well relative self-start grid grid-cols-3 p-1 rounded-full">
                    <m.span
                      aria-hidden="true"
                      className="ocular-cap pointer-events-none absolute top-1 bottom-1 left-1 rounded-full flex items-start justify-center"
                      style={{ width: 'calc((100% - 8px) / 3)' }}
                      initial={false}
                      animate={{ x: `${activeTabIdx * 100}%` }}
                      transition={SPRING_DETENT}
                    >
                      <span className="mt-[3px] w-4 h-[2px] rounded-full bg-amber" />
                    </m.span>
                    {FEATURE_TABS.map((tab) => (
                      <Tabs.Trigger
                        key={tab.id}
                        value={tab.id}
                        onClick={(e) => { if (e.detail > 0) e.currentTarget.blur() }}
                        className="feature-tab group relative z-1 min-h-10 px-4 border-0 rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-amber focus-visible:outline-offset-[-2px] inline-flex items-center justify-center gap-1.5 font-mono font-bold text-[0.74rem] leading-none tracking-[0.08em] uppercase text-ink-subtle cursor-pointer whitespace-nowrap transition-colors duration-180 hover:text-silver data-[state=active]:text-silver"
                      >
                        <span className="text-ink-subtle group-data-[state=active]:text-amber transition-colors">{tab.num}</span>
                        <span>{t(`scenes.${tab.id}`)}</span>
                      </Tabs.Trigger>
                    ))}
                  </Tabs.List>
                  <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2.5"><PhotoStepper /><HudLayoutSwitch /></div>
                </div>
                <div className="grid items-start">
                  {FEATURE_TABS.map(({ id, step: targetStep, Panel }) => {
                    const isActive = step === targetStep || (step > 4 && targetStep === 4)
                    return (
                      <Tabs.Content key={id} value={id} forceMount asChild>
                        <m.div className="feature-slot col-start-1 row-start-1 min-w-0" initial={false} animate={isActive ? { opacity: 1, y: 0, visibility: 'visible' } : { opacity: 0, y: step > targetStep ? -18 : 18, transitionEnd: { visibility: 'hidden' } }} transition={SPRING_SHEET} style={{ pointerEvents: isActive ? 'auto' : 'none' }} {...stageAttrs(isActive)}>
                          <Panel headingId={`h-${id}`} />
                        </m.div>
                      </Tabs.Content>
                    )
                  })}
                </div>
              </Tabs.Root>
            </m.div>
          </div>
          <m.section className="absolute inset-0 z-26 flex items-center justify-center pt-[calc(var(--header)+12px)] pb-5" style={{ opacity: tiersOpacity, y: tiersY, visibility: tiersVis, pointerEvents: step === 5 ? 'auto' : 'none' }} aria-labelledby="h-tiers" {...stageAttrs(step === 5)}>
            <div style={{ width: innerW, transform: scaleStyle }} className="shrink-0 origin-center px-[var(--gutter)] flex justify-center"><TiersStage headingId="h-tiers" /></div>
          </m.section>
          <m.section className="absolute inset-0 z-26 pt-[var(--header)] flex flex-col items-stretch justify-between" style={{ opacity: privacyOpacity, y: privacyY, visibility: privacyVis, pointerEvents: step === 6 ? 'auto' : 'none' }} aria-labelledby="h-download" {...stageAttrs(step === 6)}>
            <div className="flex-1 flex items-center justify-center py-3 px-[var(--gutter)]">
              <div style={{ transform: scaleStyle }} className="origin-center flex justify-center"><PrivacyStage headingId="h-download" /></div>
            </div>
            <div className="deck-footer w-full shrink-0"><Footer /></div>
          </m.section>
        </div>
      </div>
      {SCENES.map((s) => <div key={s.id} id={s.id} className="h-svh pointer-events-none" aria-hidden="true" />)}
    </div>
  )
}
