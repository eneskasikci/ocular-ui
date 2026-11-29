import { createContext, useContext } from 'react'
import en from './locales/en.ts'
import {
  format,
  LOCALE_META,
  localeFromPathname,
  localePath,
  SUPPORTED_LOCALES,
  type Locale,
  type MessageKey,
  type Messages,
} from './types.ts'

export const BANNER_DISMISSED_KEY = 'ocular-lang-banner-dismissed'

const CACHE: Partial<Record<Locale, Messages>> = { en }
const LOADERS = import.meta.glob<{ default: Messages }>(['./locales/*.ts', '!./locales/en.ts'])

export const getCachedMessages = (locale: Locale): Messages | undefined => CACHE[locale]

export async function loadMessages(locale: Locale): Promise<Messages> {
  const cached = CACHE[locale]
  if (cached) return cached
  const load = LOADERS[`./locales/${locale}.ts`]
  if (!load) return en
  const loaded = (await load()).default
  CACHE[locale] = loaded
  return loaded
}

export function matchLocale(raw: string): Locale | null {
  const normalized = raw.trim().toLowerCase().replace(/_/g, '-')
  if (!normalized) return null

  const exact = SUPPORTED_LOCALES.find(
    (code) => code.toLowerCase() === normalized || LOCALE_META[code].slug === normalized,
  )
  if (exact) return exact

  const [base, sub] = normalized.split('-')
  if (base === 'zh') return !sub || sub === 'hans' || sub === 'cn' || sub === 'sg' ? 'zh-Hans' : null
  if (base === 'pt') return 'pt-BR'
  return SUPPORTED_LOCALES.find((code) => code.toLowerCase() === base) ?? null
}

export function detectBrowserLocale(): Locale | null {
  if (typeof navigator === 'undefined') return null
  const navLangs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const lang of navLangs) {
    const matched = lang ? matchLocale(lang) : null
    if (matched) return matched
  }
  return null
}

export function applyDocumentMeta(locale: Locale, messages: Messages): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = LOCALE_META[locale].htmlLang
  document.title = messages['meta.title']
  document.querySelector('meta[name="description"]')?.setAttribute('content', messages['meta.description'])
}

export function resolveInitialLocale(): Locale {
  return typeof window === 'undefined' ? 'en' : (localeFromPathname(window.location.pathname) ?? 'en')
}

export function redirectLegacyLangParam(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  const matched = params.get('lang') ? matchLocale(params.get('lang')!) : null
  if (!matched) return false

  params.delete('lang')
  const search = params.toString()
  const target = `${localePath(matched)}${search ? `?${search}` : ''}${window.location.hash}`
  if (target === `${window.location.pathname}${window.location.search}${window.location.hash}`) return false
  window.location.replace(target)
  return true
}

export interface I18nContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  messages: Messages
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  format: typeof format
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
