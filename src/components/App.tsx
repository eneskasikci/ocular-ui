import { LazyMotion, MotionConfig } from 'motion/react'
import { I18nProvider, type Locale } from '../i18n'
import { HomePage } from './FilmStrip'
const loadMotionFeatures = () => import('motion/react').then((mod) => mod.domAnimation)
export function App({ initialLocale }: { initialLocale?: Locale }) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <HomePage />
        </MotionConfig>
      </LazyMotion>
    </I18nProvider>
  )
}
