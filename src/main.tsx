import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/app.css'
import { App } from './components/FilmStrip'
import { applyDocumentMeta, getCachedMessages, loadMessages, redirectLegacyLangParam, resolveInitialLocale, type Locale, type Messages } from './i18n'

const mount = (locale: Locale, messages: Messages) => {
  applyDocumentMeta(locale, messages)
  createRoot(document.getElementById('root')!).render(<StrictMode><App initialLocale={locale} /></StrictMode>)
}
if (!redirectLegacyLangParam()) {
  const initial = resolveInitialLocale(), cached = getCachedMessages(initial)
  if (cached) mount(initial, cached)
  else void loadMessages(initial).then((m) => mount(initial, m)).catch(() => mount('en', getCachedMessages('en')!))
}
