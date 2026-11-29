import { SITE_URL } from '../config.ts'
import type en from './locales/en.ts'

export const SUPPORTED_LOCALES = [
  'en', 'tr', 'de', 'fr', 'es', 'it', 'ja', 'ko', 'zh-Hans', 'pt-BR',
] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]
export type SceneId = 'top' | 'camera' | 'recipes' | 'capture' | 'raw' | 'tiers' | 'privacy'

export interface LocaleMeta {
  label: string
  short: string
  slug: string
  htmlLang: string
  hreflang: string
  ogLocale: string
  suggestCta: string
}

const META_ROWS: Record<
  Locale,
  readonly [label: string, short: string, ogLocale: string, suggestCta: string, slug?: string, lang?: string]
> = {
  en: ['English', 'EN', 'en_US', 'View in English', ''],
  tr: ['Türkçe', 'TR', 'tr_TR', 'Türkçe olarak görüntüle'],
  de: ['Deutsch', 'DE', 'de_DE', 'Auf Deutsch ansehen'],
  fr: ['Français', 'FR', 'fr_FR', 'Voir en français'],
  es: ['Español', 'ES', 'es_ES', 'Ver en español'],
  it: ['Italiano', 'IT', 'it_IT', 'Visualizza in italiano'],
  ja: ['日本語', 'JA', 'ja_JP', '日本語で見る'],
  ko: ['한국어', 'KO', 'ko_KR', '한국어로 보기'],
  'zh-Hans': ['简体中文', '中文', 'zh_CN', '查看简体中文版', 'zh-hans'],
  'pt-BR': ['Português', 'PT', 'pt_BR', 'Ver em português', 'pt', 'pt'],
}

export const LOCALE_META = Object.fromEntries(
  SUPPORTED_LOCALES.map((code) => {
    const [label, short, ogLocale, suggestCta, slug = code, lang = code] = META_ROWS[code]
    return [code, { label, short, slug, htmlLang: lang, hreflang: lang, ogLocale, suggestCta }]
  }),
) as Record<Locale, LocaleMeta>

export const localePath = (locale: Locale): string =>
  LOCALE_META[locale].slug ? `/${LOCALE_META[locale].slug}/` : '/'

export const localeUrl = (locale: Locale, origin = SITE_URL): string =>
  `${origin}${localePath(locale)}`

export function localeFromPathname(pathname: string): Locale | null {
  const segment = pathname.replace(/^\/+|\/+$/g, '').split('/')[0]?.toLowerCase() ?? ''
  return segment ? (SUPPORTED_LOCALES.find((code) => LOCALE_META[code].slug === segment) ?? null) : null
}

export type Messages = {
  readonly [K in keyof typeof en]: (typeof en)[K] extends string
    ? string
    : (typeof en)[K] extends readonly (readonly [string, string])[]
      ? readonly (readonly [string, string])[]
      : readonly [string, string, string, string]
}

export type MessageKey = {
  [K in keyof Messages]: Messages[K] extends string ? K : never
}[keyof Messages]

export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.hasOwn(vars, key) ? String(vars[key]) : `{${key}}`,
  )
}
