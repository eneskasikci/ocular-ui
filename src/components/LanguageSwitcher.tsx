import { useId, useRef, useState } from 'react'
import { Check, ChevronDown, Globe, X } from 'lucide-react'
import { cn, SPRING_SHEET } from '../config'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import {
  BANNER_DISMISSED_KEY,
  detectBrowserLocale,
  LOCALE_META,
  localePath,
  SUPPORTED_LOCALES,
  useI18n,
  type Locale,
} from '../i18n'

export function LanguageSwitcher() {
  const { locale, t } = useI18n(),
    [open, setOpen] = useState(false),
    [hash, setHash] = useState(''),
    id = useId(),
    popRef = useRef<HTMLElement>(null)
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-expanded={open}
        aria-controls={id}
        aria-label={t('a11y.selectLanguage')}
        className="ocular-key max-xs:[&>svg]:hidden inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full text-silver font-mono font-bold text-[0.72rem] leading-none tracking-[0.08em] cursor-pointer hover:text-amber"
      >
        <Globe size={14} strokeWidth={1.9} aria-hidden="true" />
        <span>{LOCALE_META[locale].short}</span>
        <ChevronDown
          size={12}
          strokeWidth={2}
          aria-hidden="true"
          className={cn(
            'transition-transform duration-180 ease-ocular motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>
      <nav
        ref={popRef}
        id={id}
        popover="auto"
        aria-label={t('a11y.language')}
        onToggle={(e) => {
          const next = e.newState === 'open'
          if (next) setHash(window.location.hash)
          setOpen(next)
        }}
        className="lang-popover fixed top-[calc(var(--header)-4px)] right-(--gutter) left-auto bottom-auto m-0 min-w-[196px] p-1 rounded-[3px] bg-obsidian/96 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none text-silver"
      >
        {SUPPORTED_LOCALES.map((code) => {
          const active = code === locale,
            meta = LOCALE_META[code]
          return (
            <a
              key={code}
              href={`${localePath(code)}${hash}`}
              hrefLang={meta.hreflang}
              lang={meta.htmlLang}
              aria-current={active ? 'page' : undefined}
              onClick={() => popRef.current?.hidePopover()}
              className={cn(
                'flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-[0.84rem] font-body font-medium no-underline outline-none transition-colors duration-150',
                active
                  ? 'text-amber bg-amber/10 font-semibold'
                  : 'text-silver/88 hover:bg-silver/8 hover:text-silver focus-visible:bg-silver/8',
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

export function LanguageBanner() {
  const { locale } = useI18n()
  const [suggested, setSuggested] = useState<Locale | null>(() => {
    if (locale !== 'en' || typeof window === 'undefined' || window.location.pathname !== '/') return null
    try {
      if (window.localStorage.getItem(BANNER_DISMISSED_KEY) === '1') return null
    } catch {
      /* ignore */
    }
    const detected = detectBrowserLocale()
    return detected && detected !== 'en' ? detected : null
  })
  const meta = suggested ? LOCALE_META[suggested] : null,
    href = suggested ? localePath(suggested) : ''
  return (
    <AnimatePresence>
      {suggested && meta && (
        <m.aside
          key={suggested}
          aria-label={meta.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={SPRING_SHEET}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2*var(--gutter))] flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-[2px] bg-obsidian/94 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none"
        >
          <a
            href={href}
            hrefLang={meta.hreflang}
            lang={meta.htmlLang}
            onClick={(e) => {
              if (window.location.hash) {
                e.preventDefault()
                window.location.assign(`${href}${window.location.hash}`)
              }
            }}
            className="inline-flex items-center gap-1.5 text-silver hover:text-amber no-underline font-body text-[0.84rem] font-medium whitespace-nowrap"
          >
            <span>{meta.suggestCta}</span>
            <span aria-hidden="true">→</span>
          </a>
          <button
            type="button"
            aria-label="Dismiss language suggestion"
            onClick={() => {
              try {
                window.localStorage.setItem(BANNER_DISMISSED_KEY, '1')
              } catch {
                /* ignore */
              }
              setSuggested(null)
            }}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[2px] text-ink-subtle hover:text-silver hover:bg-silver/10 cursor-pointer transition-colors duration-150"
          >
            <X size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        </m.aside>
      )}
    </AnimatePresence>
  )
}
