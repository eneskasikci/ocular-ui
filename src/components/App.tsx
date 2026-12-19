import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { I18nProvider, type Locale } from '../i18n'
import { HomePage } from './FilmStrip'

export function App({ initialLocale }: { initialLocale?: Locale }) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <HomePage />
        </MotionConfig>
      </LazyMotion>
    </I18nProvider>
  )
}
