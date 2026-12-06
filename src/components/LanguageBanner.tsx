import { useState } from 'react'
import { X } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { BANNER_DISMISSED_KEY, detectBrowserLocale, LOCALE_META, localePath, useI18n, type Locale } from '../i18n'
import { SPRING_SHEET } from '../lib/motion'

function getSuggestedLocale(currentLocale: Locale): Locale | null {
  if (currentLocale !== 'en' || typeof window === 'undefined' || window.location.pathname !== '/') return null
  try { if (window.localStorage.getItem(BANNER_DISMISSED_KEY) === '1') return null } catch { /* ignore */ }
  const detected = detectBrowserLocale()
  return detected && detected !== 'en' ? detected : null
}

export function LanguageBanner() {
  const { locale } = useI18n()
  const [suggested, setSuggested] = useState<Locale | null>(() => getSuggestedLocale(locale))
  const meta = suggested ? LOCALE_META[suggested] : null
  const href = suggested ? localePath(suggested) : ''
  return (
    <AnimatePresence>
      {suggested && meta && (
        <m.aside
          key={suggested} aria-label={meta.label}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={SPRING_SHEET}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2*var(--gutter))] flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-[2px] bg-obsidian/94 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none"
        >
          <a
            href={href} hrefLang={meta.hreflang} lang={meta.htmlLang}
            onClick={(e) => { if (window.location.hash) { e.preventDefault(); window.location.assign(`${href}${window.location.hash}`) } }}
            className="inline-flex items-center gap-1.5 text-silver hover:text-amber no-underline font-body text-[0.84rem] font-medium whitespace-nowrap"
          >
            <span>{meta.suggestCta}</span><span aria-hidden="true">→</span>
          </a>
          <button
            type="button" aria-label="Dismiss language suggestion"
            onClick={() => { try { window.localStorage.setItem(BANNER_DISMISSED_KEY, '1') } catch { /* ignore */ } setSuggested(null) }}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[2px] text-ink-subtle hover:text-silver hover:bg-silver/10 cursor-pointer transition-colors duration-150"
          >
            <X size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        </m.aside>
      )}
    </AnimatePresence>
  )
}
