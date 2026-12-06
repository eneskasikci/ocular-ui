import { createContext, createElement, useCallback, useContext, useMemo, type ReactNode } from 'react'
import en from './locales/en.ts'
import { format, LOCALE_META, localeFromPathname, localePath, SUPPORTED_LOCALES, type Locale, type MessageKey, type Messages } from './types.ts'
export * from './types.ts'
export const BANNER_DISMISSED_KEY = 'ocular-lang-banner-dismissed'
const CACHE: Partial<Record<Locale, Messages>> = { en }
const LOADERS = import.meta.glob<{ default: Messages }>(['./locales/*.ts', '!./locales/en.ts'])
export const getCachedMessages = (locale: Locale) => CACHE[locale]
export async function loadMessages(locale: Locale): Promise<Messages> {
  if (CACHE[locale]) return CACHE[locale]
  const load = LOADERS[`./locales/${locale}.ts`]
  return load ? (CACHE[locale] = (await load()).default) : en
}
export function matchLocale(raw: string): Locale | null {
  const norm = raw.trim().toLowerCase().replace(/_/g, '-')
  if (!norm) return null
  const exact = SUPPORTED_LOCALES.find((c) => c.toLowerCase() === norm || LOCALE_META[c].slug === norm)
  if (exact) return exact
  const [base, sub] = norm.split('-')
  if (base === 'zh') return !sub || sub === 'hans' || sub === 'cn' || sub === 'sg' ? 'zh-Hans' : null
  return base === 'pt' ? 'pt-BR' : (SUPPORTED_LOCALES.find((c) => c.toLowerCase() === base) ?? null)
}
export const detectBrowserLocale = () => (typeof navigator === 'undefined' ? null : (navigator.languages?.length ? navigator.languages : [navigator.language]).map((l) => (l ? matchLocale(l) : null)).find(Boolean) ?? null)
export function applyDocumentMeta(locale: Locale, messages: Messages) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = LOCALE_META[locale].htmlLang
  document.title = messages['meta.title']
  document.querySelector('meta[name="description"]')?.setAttribute('content', messages['meta.description'])
}
export const resolveInitialLocale = (): Locale => (typeof window === 'undefined' ? 'en' : (localeFromPathname(window.location.pathname) ?? 'en'))
export function redirectLegacyLangParam(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  const matched = params.get('lang') ? matchLocale(params.get('lang')!) : null
  if (!matched) return false
  params.delete('lang')
  const target = `${localePath(matched)}${params.toString() ? `?${params}` : ''}${window.location.hash}`
  if (target === `${window.location.pathname}${window.location.search}${window.location.hash}`) return false
  window.location.replace(target)
  return true
}
export interface I18nContextValue { locale: Locale; setLocale: (next: Locale) => void; messages: Messages; t: (key: MessageKey, vars?: Record<string, string | number>) => string; format: typeof format }
const I18nContext = createContext<I18nContextValue | null>(null)
export function I18nProvider({ initialLocale, children }: { initialLocale?: Locale; children: ReactNode }) {
  const locale = initialLocale ?? resolveInitialLocale()
  const messages = CACHE[locale] ?? en
  const setLocale = useCallback((next: Locale) => { if (next !== locale && typeof window !== 'undefined') window.location.assign(`${localePath(next)}${window.location.hash}`) }, [locale])
  const value = useMemo<I18nContextValue>(() => ({ locale, setLocale, messages, t: (k: MessageKey, vars) => (vars ? format(messages[k], vars) : messages[k]), format }), [locale, setLocale, messages])
  return createElement(I18nContext, { value }, children)
}
export const useI18n = () => { const ctx = useContext(I18nContext); if (!ctx) throw new Error('useI18n must be used within I18nProvider'); return ctx }
