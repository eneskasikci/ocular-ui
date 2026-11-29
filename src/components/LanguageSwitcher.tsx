import { useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { DropdownMenu } from 'radix-ui'
import { LOCALE_META, localePath, SUPPORTED_LOCALES, useI18n } from '../i18n'
import { cn } from '../lib/cn'
import { SPRING_SHEET } from '../lib/motion'

export function LanguageSwitcher() {
  const { locale, t } = useI18n()
  const [open, setOpen] = useState(false)
  const [hash, setHash] = useState('')

  return (
    <DropdownMenu.Root
      open={open}
      onOpenChange={(next) => { if (next && typeof window !== 'undefined') setHash(window.location.hash); setOpen(next) }}
    >
      <DropdownMenu.Trigger
        aria-label={t('a11y.selectLanguage')}
        className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-full bg-obsidian/84 border border-hair text-silver font-mono font-bold text-[0.74rem] leading-none tracking-[0.06em] cursor-pointer transition-colors duration-180 ease-ocular hover:border-amber hover:text-amber"
      >
        <Globe size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>{LOCALE_META[locale].short}</span>
        <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className={cn('transition-transform duration-180 ease-ocular motion-reduce:transition-none', open && 'rotate-180')} />
      </DropdownMenu.Trigger>
      <AnimatePresence>
        {open && (
          <DropdownMenu.Portal forceMount>
            <DropdownMenu.Content forceMount asChild align="end" sideOffset={8} aria-label={t('a11y.language')}>
              <m.div
                initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.97 }} transition={SPRING_SHEET}
                className="z-100 min-w-[196px] p-1.5 rounded-2xl bg-[#0f1014]/96 border border-hair-strong shadow-[0_18px_48px_rgba(0,0,0,.6)] backdrop-blur-xs reduced-transparency:bg-graphite"
              >
                {SUPPORTED_LOCALES.map((code) => {
                  const active = code === locale
                  const meta = LOCALE_META[code]
                  return (
                    <DropdownMenu.Item key={code} asChild>
                      <a
                        href={`${localePath(code)}${hash}`} hrefLang={meta.hreflang} lang={meta.htmlLang} aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-[0.86rem] font-body font-medium no-underline cursor-pointer outline-none transition-colors duration-150',
                          active ? 'text-amber bg-amber/14 font-semibold' : 'text-silver/90 data-highlighted:bg-graphite/80 data-highlighted:text-silver',
                        )}
                      >
                        <span>{meta.label}</span>
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[0.7rem] tracking-[0.06em] opacity-75">
                          {active && <Check size={12} strokeWidth={2.4} aria-hidden="true" />}
                          <span>{meta.short}</span>
                        </span>
                      </a>
                    </DropdownMenu.Item>
                  )
                })}
              </m.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        )}
      </AnimatePresence>
    </DropdownMenu.Root>
  )
}
