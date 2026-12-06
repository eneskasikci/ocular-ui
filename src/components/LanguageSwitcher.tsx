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
        className="ocular-key inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full text-silver font-mono font-bold text-[0.72rem] leading-none tracking-[0.08em] cursor-pointer hover:text-amber"
      >
        <Globe size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>{LOCALE_META[locale].short}</span>
        <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className={cn('transition-transform duration-180 ease-ocular motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      <nav
        ref={popRef} id={id} popover="auto" aria-label={t('a11y.language')}
        onToggle={(e) => { const next = e.newState === 'open'; if (next) setHash(window.location.hash); setOpen(next) }}
        className="lang-popover fixed top-[calc(var(--header)-4px)] right-(--gutter) left-auto bottom-auto m-0 min-w-[196px] p-1 rounded-[3px] bg-obsidian/96 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none text-silver"
      >
        {SUPPORTED_LOCALES.map((code) => {
          const active = code === locale
          const meta = LOCALE_META[code]
          return (
            <a
              key={code} href={`${localePath(code)}${hash}`} hrefLang={meta.hreflang} lang={meta.htmlLang} aria-current={active ? 'page' : undefined}
              onClick={() => popRef.current?.hidePopover()}
              className={cn(
                'flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-[0.84rem] font-body font-medium no-underline outline-none transition-colors duration-150',
                active ? 'text-amber bg-amber/10 font-semibold' : 'text-silver/88 hover:bg-silver/8 hover:text-silver focus-visible:bg-silver/8',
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
