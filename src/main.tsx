import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/app.css'
import App from './App.tsx'
import { applyDocumentMeta, getCachedMessages, loadMessages, redirectLegacyLangParam, resolveInitialLocale, type Locale, type Messages } from './i18n'

function mount(locale: Locale, messages: Messages) {
  applyDocumentMeta(locale, messages)
  createRoot(document.getElementById('root')!).render(<StrictMode><App initialLocale={locale} /></StrictMode>)
}

if (!redirectLegacyLangParam()) {
  const initialLocale = resolveInitialLocale()
  const cached = getCachedMessages(initialLocale)
  if (cached) mount(initialLocale, cached)
  else {
    void loadMessages(initialLocale)
      .then((messages) => ({ locale: initialLocale, messages }))
      .catch(() => ({ locale: 'en' as const, messages: getCachedMessages('en')! }))
      .then(({ locale, messages }) => mount(locale, messages))
  }
}
