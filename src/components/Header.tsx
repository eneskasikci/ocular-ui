import type { MotionValue } from 'motion/react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { SCENES } from '../config'
import { useI18n } from '../i18n'
import { cn } from '../lib/cn'
import { SPRING_SHEET } from '../lib/motion'
import { GetItButton } from './GetItButton'
import { LanguageSwitcher } from './LanguageSwitcher'
import { MeniscusMark } from './MeniscusMark'

interface HeaderProps {
  active: number
  progress: MotionValue<number>
  onJumpFrame: (index: number) => void
}

export function Header({ active, progress, onJumpFrame }: HeaderProps) {
  const { t } = useI18n()

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-(--header) flex items-center justify-between gap-2.5 px-(--gutter) transition-[background-color,border-color] duration-300 ease-ocular reduced-transparency:bg-deep reduced-transparency:bg-none reduced-transparency:backdrop-blur-none',
        active > 0
          ? 'bg-obsidian/94 border-b border-hair'
          : 'bg-[linear-gradient(180deg,rgba(8,9,11,0.9),rgba(8,9,11,0.52)_68%,rgba(8,9,11,0))] border-b border-transparent',
      )}
    >
      <a
        href="#start"
        aria-label={t('a11y.backToTop')}
        onClick={(e) => {
          e.preventDefault()
          onJumpFrame(0)
        }}
        className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] text-ink no-underline shrink-0"
      >
        <MeniscusMark className="w-6 h-6" />
        <span className="font-wordmark font-bold text-[0.9rem] xs:text-[1.02rem] leading-none tracking-[0.14em]">OCULAR</span>
      </a>

      {/* Desktop 00A–05A clickable film progress jump pills */}
      <nav
        aria-label={t('a11y.cameraFeatures')}
        className="hidden tablet:flex items-center gap-0.5"
      >
        {SCENES.map((scene, idx) => {
          const isCurrent = idx === active
          const label = t(`scenes.${scene.id}`)
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onJumpFrame(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={t('film.jumpToFrame', { code: scene.code, label })}
              className={cn(
                'inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2.5 font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase cursor-pointer rounded-[4px] transition-colors duration-150',
                isCurrent ? 'text-amber bg-amber/12' : 'text-silver/68 hover:text-silver hover:bg-silver/8',
              )}
            >
              {scene.code}
            </button>
          )
        })}
      </nav>

      <div className="flex items-center justify-end gap-2.5 min-w-0">
        <AnimatePresence>
          {active > 0 && (
            <m.div
              key="header-cta"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SHEET}
              className="hidden xs:block"
            >
              <GetItButton size="compact" className="min-h-[44px] px-3.5 text-[0.82rem] gap-1.5" />
            </m.div>
          )}
        </AnimatePresence>
        <LanguageSwitcher />
      </div>

      {/* Subtle horizontal Rangefinder Amber scroll progress hairline along header bottom */}
      <m.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-amber/85"
      />
    </header>
  )
}
