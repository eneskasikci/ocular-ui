import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { SCENES } from '../config'
import { useI18n } from '../i18n'
import { SPRING_SHEET } from '../lib/motion'
import { GetItButton } from './GetItButton'
import { LanguageSwitcher } from './LanguageSwitcher'
import { MeniscusMark } from './MeniscusMark'

export function Header({ active, onGoTop }: { active: number; onGoTop?: () => void }) {
  const { t } = useI18n()
  const scene = SCENES[active] ?? SCENES[0]
  const sceneLabel = scene.id === 'top' ? 'Ocular' : t(`scenes.${scene.id}`)

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-(--header) flex xs:grid xs:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2.5 xs:gap-3.5 px-(--gutter) bg-[linear-gradient(180deg,rgba(11,12,14,.94),rgba(11,12,14,.72)_68%,rgba(11,12,14,0))] reduced-transparency:bg-deep reduced-transparency:bg-none">
      <a
        href="#top"
        aria-label={t('a11y.backToTop')}
        onClick={(e) => { if (!onGoTop) return; e.preventDefault(); onGoTop() }}
        className="inline-flex items-center gap-2 min-h-[44px] text-ink no-underline shrink-0 xs:justify-self-start"
      >
        <MeniscusMark className="w-6 h-6" />
        <span className="font-wordmark font-bold text-[0.92rem] xs:text-[1.05rem] leading-none tracking-[0.1em]">OCULAR</span>
      </a>

      <div className="flex items-center justify-center min-w-0 xs:justify-self-center">
        <AnimatePresence>
          {active > 0 && (
            <m.div key="header-cta" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={SPRING_SHEET}>
              <GetItButton size="compact" className="min-h-[38px] px-3 text-[0.82rem] gap-1.5 xs:min-h-10 xs:px-4 xs:text-[0.88rem] xs:gap-2" />
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex xs:justify-self-end items-center justify-end gap-3 min-w-0">
        <span className="hidden xs:inline font-mono font-bold text-[0.76rem] tracking-[0.14em] tabular-nums text-ink-muted whitespace-nowrap" aria-hidden="true">
          {String(active + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
          <span className="hidden deck:inline"> · {sceneLabel.toUpperCase()}</span>
        </span>
        <LanguageSwitcher />
      </div>
    </header>
  )
}
