import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { LazyMotion, MotionConfig, useMotionValue, useReducedMotion } from 'motion/react'
import { SCENES } from './config'
import { useDesktopDeckNav } from './hooks/useDesktopDeckNav'
import { Backdrop } from './components/Backdrop'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LanguageBanner } from './components/LanguageBanner'
import { FilmStripStage } from './components/filmstrip/FilmStripStage'
import { I18nProvider, useI18n, type Locale } from './i18n'

const DESKTOP_QUERY = '(min-width: 768px)'
const loadMotionFeatures = () => import('./motionFeatures').then((m) => m.default)
const mqlCache = new Map<string, MediaQueryList>()
const getMql = (q: string) => mqlCache.get(q) ?? mqlCache.set(q, window.matchMedia(q)).get(q)!

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((cb: () => void) => {
    const mql = getMql(query)
    mql.addEventListener('change', cb)
    return () => mql.removeEventListener('change', cb)
  }, [query])
  return useSyncExternalStore(subscribe, () => getMql(query).matches, () => false)
}

function HomePage() {
  const { t } = useI18n()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const reduce = Boolean(useReducedMotion())
  const deckEnabled = isDesktop && !reduce
  const [mobileFrame, setMobileFrame] = useState(0)
  const progress = useMotionValue(0)
  const stageRef = useRef<HTMLElement | null>(null)

  const { step, goToStep } = useDesktopDeckNav({ enabled: deckEnabled, stageRef })
  const activeFrame = deckEnabled ? step : mobileFrame

  const onJumpFrame = useCallback((index: number) => {
    if (deckEnabled) {
      goToStep(index)
      return
    }
    const safeIdx = Math.max(0, Math.min(SCENES.length - 1, index))
    document.getElementById(SCENES[safeIdx].id)?.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start',
    })
    setMobileFrame(safeIdx)
  }, [deckEnabled, goToStep, reduce])

  const onExplore = useCallback(() => onJumpFrame(1), [onJumpFrame])

  return (
    <>
      <Backdrop />
      <a className="fixed left-(--gutter) -top-[100px] focus:top-2 z-100 px-4 py-3 bg-silver text-obsidian rounded-lg font-bold" href="#main">
        {t('a11y.skipToContent')}
      </a>
      <Header active={activeFrame} progress={progress} onJumpFrame={onJumpFrame} />
      <main id="main">
        <FilmStripStage
          stageRef={stageRef}
          isDesktop={isDesktop}
          activeFrame={activeFrame}
          onActiveFrameChange={setMobileFrame}
          onExplore={onExplore}
          progressOutput={progress}
        />
      </main>
      <Footer />
      <LanguageBanner />
    </>
  )
}

export default function App({ initialLocale }: { initialLocale?: Locale }) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user"><HomePage /></MotionConfig>
      </LazyMotion>
    </I18nProvider>
  )
}
