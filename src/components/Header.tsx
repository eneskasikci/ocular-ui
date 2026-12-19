import { useId, useRef } from 'react'
import { Menu } from 'lucide-react'
import { cn, SCENES, SPRING_SHEET } from '../config'
import { useI18n } from '../i18n'
import { GetItButton, MeniscusMark } from './Chrome'
import { LanguageSwitcher } from './LanguageSwitcher'
import { AnimatePresence, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
export function Header({
  active,
  progress,
  onJumpFrame,
}: {
  active: number
  progress: MotionValue<number>
  onJumpFrame: (index: number) => void
}) {
  const { t } = useI18n()
  const menu = useRef<HTMLElement>(null)
  const id = useId()
  const links = (
    <>
      {SCENES.slice(1).map((scene, i) => (
        <button
          key={scene.id}
          type="button"
          onClick={() => {
            menu.current?.hidePopover()
            onJumpFrame(i + 1)
          }}
          aria-current={i + 1 === active ? 'step' : undefined}
          className={cn(
            'inline-flex items-center gap-2 min-h-11 px-3 font-semibold text-sm cursor-pointer rounded-sm hover:bg-silver/8',
            i + 1 === active && 'text-amber bg-amber/10',
          )}
        >
          <span className="font-mono text-xs opacity-75" aria-hidden="true">
            {scene.code}
          </span>
          {t(`scenes.${scene.id}`)}
        </button>
      ))}
      <a
        href="#tiers"
        onClick={() => menu.current?.hidePopover()}
        className="inline-flex items-center min-h-11 px-3 font-bold text-sm no-underline hover:underline"
      >
        {t('recipes.freeBadge')} / Pro
      </a>
    </>
  )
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
        <span
          className={cn(
            active > 0 && 'max-xs:hidden',
            'font-wordmark font-bold text-[0.9rem] xs:text-[1.02rem] leading-none tracking-[0.14em]',
          )}
        >
          OCULAR
        </span>
      </a>
      <nav aria-label={t('a11y.cameraFeatures')} className="hidden xl:flex items-center">
        {links}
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
            >
              <GetItButton
                size="compact"
                className="min-h-[44px] max-xs:px-3 max-xs:text-xs max-xs:gap-1 max-xs:[&>span:last-child]:hidden"
              />
            </m.div>
          )}
        </AnimatePresence>
        <LanguageSwitcher />
        <button
          type="button"
          popoverTarget={id}
          aria-label={t('a11y.cameraFeatures')}
          className="ocular-key xl:hidden rounded-full w-11 h-11 shrink-0 grid place-items-center"
        >
          <Menu size={18} />
        </button>
        <nav
          ref={menu}
          popover="auto"
          id={id}
          aria-label={t('a11y.cameraFeatures')}
          className="xl:hidden fixed top-(--header) right-(--gutter) left-auto bottom-auto m-0 bg-deep text-silver rounded border border-hair p-2 max-h-[75svh] [&:popover-open]:flex flex-col"
        >
          {links}
        </nav>
      </div>
      <m.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-amber/85"
      />
    </header>
  )
}
