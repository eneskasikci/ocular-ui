import { useCallback, useSyncExternalStore } from 'react'
import { LazyMotion, MotionConfig, useReducedMotion } from 'motion/react'
import { SCENES } from './config'
import { Backdrop } from './components/Backdrop'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LanguageBanner } from './components/LanguageBanner'
import { CameraExperience } from './components/scenes/CameraExperience'
import { useActiveScene } from './hooks/useActiveScene'
import { useDesktopDeckNav } from './hooks/useDesktopDeckNav'
import { I18nProvider, useI18n, type Locale } from './i18n'

const DECK_QUERY = '(min-width: 900px) and (pointer: fine)'
const loadMotionFeatures = () => import('./motionFeatures').then((m) => m.default)
const mqlCache = new Map<string, MediaQueryList>()
const getMql = (q: string) => mqlCache.get(q) ?? mqlCache.set(q, window.matchMedia(q)).get(q)!
const getServerMedia = () => false

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((cb: () => void) => {
    const mql = getMql(query)
    mql.addEventListener('change', cb)
    return () => mql.removeEventListener('change', cb)
  }, [query])
  return useSyncExternalStore(subscribe, () => getMql(query).matches, getServerMedia)
}

function HomePage() {
  const { t } = useI18n()
  const reduce = Boolean(useReducedMotion())
  const isDesktop = useMediaQuery(DECK_QUERY) && !reduce
  const { step, goToStep } = useDesktopDeckNav({ enabled: isDesktop })
  const scrollActive = useActiveScene(!isDesktop)
  const active = isDesktop ? step : scrollActive
  const goTop = useCallback(() => goToStep(0), [goToStep])

  return (
    <>
      <Backdrop active={SCENES[active].backdrop} still={isDesktop ? active <= 1 : active === 0} />
      <a className="fixed left-(--gutter) -top-[100px] focus:top-2 z-100 px-4 py-3 bg-silver text-obsidian rounded-lg font-bold" href="#main">
        {t('a11y.skipToContent')}
      </a>
      <Header active={active} onGoTop={isDesktop ? goTop : undefined} />
      <main id="main"><CameraExperience isDesktop={isDesktop} step={step} goToStep={goToStep} /></main>
      {!isDesktop && <Footer />}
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
