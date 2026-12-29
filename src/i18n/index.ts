import { SITE_URL } from '../config.ts'
import de from './messages/de.json' with { type: 'json' }
import en from './messages/en.json' with { type: 'json' }
import es from './messages/es.json' with { type: 'json' }
import fr from './messages/fr.json' with { type: 'json' }
import it from './messages/it.json' with { type: 'json' }
import ja from './messages/ja.json' with { type: 'json' }
import ko from './messages/ko.json' with { type: 'json' }
import ptBR from './messages/pt-BR.json' with { type: 'json' }
import tr from './messages/tr.json' with { type: 'json' }
import zhHans from './messages/zh-Hans.json' with { type: 'json' }

type Messages = typeof en
export type MessageKey = keyof Messages

export interface Locale {
  /** Home page path. These URLs are indexed, so they never change. */
  path: string
  lang: string
  label: string
  ogLocale: string
  /** Every language file must have every key: a missing one fails `npm run check`. */
  messages: Messages
}

export const ENGLISH: Locale = { path: '/', lang: 'en', label: 'English', ogLocale: 'en_US', messages: en }

export const LOCALES: Locale[] = [
  ENGLISH,
  { path: '/tr/', lang: 'tr', label: 'Türkçe', ogLocale: 'tr_TR', messages: tr },
  { path: '/de/', lang: 'de', label: 'Deutsch', ogLocale: 'de_DE', messages: de },
  { path: '/fr/', lang: 'fr', label: 'Français', ogLocale: 'fr_FR', messages: fr },
  { path: '/es/', lang: 'es', label: 'Español', ogLocale: 'es_ES', messages: es },
  { path: '/it/', lang: 'it', label: 'Italiano', ogLocale: 'it_IT', messages: it },
  { path: '/ja/', lang: 'ja', label: '日本語', ogLocale: 'ja_JP', messages: ja },
  { path: '/ko/', lang: 'ko', label: '한국어', ogLocale: 'ko_KR', messages: ko },
  { path: '/zh-hans/', lang: 'zh-Hans', label: '简体中文', ogLocale: 'zh_CN', messages: zhHans },
  { path: '/pt/', lang: 'pt', label: 'Português', ogLocale: 'pt_BR', messages: ptBR },
]

export const absolute = (path: string) => `${SITE_URL}${path}`

/** Returns a lookup that also fills `{placeholders}`. */
export const translator =
  ({ messages }: Locale) =>
  (key: MessageKey, values: Record<string, string> = {}) =>
    messages[key].replace(/\{(\w+)\}/g, (slot, name: string) => values[name] ?? slot)

export type Translate = ReturnType<typeof translator>
