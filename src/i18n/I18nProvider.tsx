import { useCallback, useMemo, type ReactNode } from 'react'
import { getCachedMessages, I18nContext, resolveInitialLocale, type I18nContextValue } from './index.ts'
import { format, localePath, type Locale, type MessageKey } from './types.ts'

export function I18nProvider({ initialLocale, children }: { initialLocale?: Locale; children: ReactNode }) {
  const locale = initialLocale ?? resolveInitialLocale()
  const messages = getCachedMessages(locale) ?? getCachedMessages('en')!
  const setLocale = useCallback(
    (next: Locale) => { if (next !== locale && typeof window !== 'undefined') window.location.assign(`${localePath(next)}${window.location.hash}`) },
    [locale],
  )
  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, messages, t: (k: MessageKey, vars) => (vars ? format(messages[k], vars) : messages[k]), format }),
    [locale, setLocale, messages],
  )
  return <I18nContext value={value}>{children}</I18nContext>
}
