import { useId, useRef, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { LOCALE_META, localePath, SUPPORTED_LOCALES, useI18n } from '../i18n'
import { cn } from '../lib/cn'

export function LanguageSwitcher() {
  const { locale, t } = useI18n()
  const [open, setOpen] = useState(false)
  const [hash, setHash] = useState('')
  const id = useId()
  const popRef = useRef<HTMLElement>(null)

  return (
    <>
      <button
        type="button" popoverTarget={id} aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={t('a11y.selectLanguage')}
        className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-full bg-obsidian/84 border border-hair text-silver font-mono font-bold text-[0.74rem] leading-none tracking-[0.06em] cursor-pointer transition-colors duration-180 ease-ocular hover:border-amber hover:text-amber"
      >
        <Globe size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>{LOCALE_META[locale].short}</span>
        <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className={cn('transition-transform duration-180 ease-ocular motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      <nav
        ref={popRef} id={id} popover="auto" aria-label={t('a11y.language')}
        onToggle={(e) => { const next = e.newState === 'open'; if (next) setHash(window.location.hash); setOpen(next) }}
        className="lang-popover fixed top-[calc(var(--header)-6px)] right-(--gutter) left-auto bottom-auto m-0 min-w-[196px] p-1.5 rounded-2xl bg-[#0f1014]/96 border border-hair-strong shadow-[0_18px_48px_rgba(0,0,0,.6)] backdrop-blur-xs reduced-transparency:bg-graphite text-silver"
      >
        {SUPPORTED_LOCALES.map((code) => {
          const active = code === locale
          const meta = LOCALE_META[code]
          return (
            <a
              key={code} href={`${localePath(code)}${hash}`} hrefLang={meta.hreflang} lang={meta.htmlLang} aria-current={active ? 'page' : undefined}
              onClick={() => popRef.current?.hidePopover()}
              className={cn(
                'flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-[0.86rem] font-body font-medium no-underline outline-none transition-colors duration-150',
                active ? 'text-amber bg-amber/14 font-semibold' : 'text-silver/90 hover:bg-graphite/80 hover:text-silver focus-visible:bg-graphite/80',
              )}
            >
              <span>{meta.label}</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[0.7rem] tracking-[0.06em] opacity-75">
                {active && <Check size={12} strokeWidth={2.4} aria-hidden="true" />}
                <span>{meta.short}</span>
              </span>
            </a>
          )
        })}
      </nav>
    </>
  )
}
