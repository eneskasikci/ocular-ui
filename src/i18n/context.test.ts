import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ocularStaticI18n, renderLocaleHtml } from '../../scripts/vite-i18n-static.ts'
import { format, loadMessages, LOCALE_META, localeFromPathname, matchLocale, SUPPORTED_LOCALES } from './index.ts'
import en from './locales/en.ts'

describe('matchLocale', () => {
  it.each([
    ['en-US', 'en'], ['TR_tr', 'tr'], ['de-AT', 'de'], ['ja-JP', 'ja'],
    ['zh', 'zh-Hans'], ['zh-CN', 'zh-Hans'], ['zh-SG', 'zh-Hans'], ['zh-Hans-HK', 'zh-Hans'], ['zh-CN-u-ca-chinese', 'zh-Hans'],
    ['zh-hansx', null], ['zh-TW', null], ['zh-Hant', null],
    ['pt', 'pt-BR'], ['pt-PT', 'pt-BR'], ['nl-NL', null], ['  ', null],
  ])('%s -> %s', (raw, expected) => expect(matchLocale(raw)).toBe(expected))
})

describe('format (I21)', () => {
  it('interpolates own keys and ignores prototype properties', () => {
    expect(format('Hello {name} ({n})', { name: 'Ocular', n: 12 })).toBe('Hello Ocular (12)')
    expect(format('{toString} {constructor} {missing}', {})).toBe('{toString} {constructor} {missing}')
  })
})

describe('locale parity & metadata (I20)', () => {
  const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join()
  it('all 10 locales match en keys, non-empty values, tuple shapes, and placeholders', async () => {
    const enKeys = Object.keys(en).sort()
    for (const code of SUPPORTED_LOCALES) {
      const msg = await loadMessages(code)
      expect(Object.keys(msg).sort(), `${code} keys`).toEqual(enKeys)
      for (const k of enKeys as (keyof typeof en)[]) {
        const [ref, val] = [en[k], msg[k]]
        const ok = typeof ref === 'string'
          ? typeof val === 'string' && val.length > 0 && placeholders(val) === placeholders(ref)
          : Array.isArray(val) && val.length === ref.length
        expect(ok, `${code}.${k}`).toBe(true)
      }
      expect(msg['tiers.proRows'].map(([label]) => label), code).toEqual(msg['tiers.freeRows'].map(([label]) => label))
      const { slug } = LOCALE_META[code]
      expect(slug ? localeFromPathname(`/${slug}/`) : code).toBe(code)
    }
  })
})

describe('renderLocaleHtml & plugin (I22a/I22b)', () => {
  const baseHtml = fs.readFileSync('index.html', 'utf8')
  it('does not interpret $& / $$ replacement patterns in translated strings', () => {
    expect(renderLocaleHtml(baseHtml, 'en', { ...en, 'meta.title': 'Ocular $& $$ $1 Camera' })).toContain('<title>Ocular $&amp; $$ $1 Camera</title>')
  })
  it('emits all 10 locales + sitemap with static endpoints only', () => {
    const emitted: Record<string, string> = {}
    const bundle = { 'index.html': { type: 'asset' as const, source: baseHtml } }
    const plugin = ocularStaticI18n()
    const hook = typeof plugin.generateBundle === 'function' ? plugin.generateBundle : plugin.generateBundle?.handler
    hook?.call({ emitFile: (f: { fileName: string; source: string }) => { emitted[f.fileName] = f.source }, error: (m: string) => { throw new Error(m) } } as never, {} as never, bundle as never, false)
    expect(emitted['sitemap.xml']).toContain('/support/')
    expect(emitted['sitemap.xml']).toContain('/privacy/')
    expect(emitted['sitemap.xml']).not.toContain('/compare/ocular-vs-mood-camera/')
    expect(Object.keys(emitted).filter((k) => k.endsWith('/index.html'))).toHaveLength(9)
    expect(bundle['index.html'].source).toContain('hreflang="x-default"')
  })
})
