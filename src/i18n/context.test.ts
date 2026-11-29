import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ocularStaticI18n, renderLocaleHtml } from '../../scripts/vite-i18n-static.ts'
import { loadMessages, matchLocale } from './context.ts'
import en from './locales/en.ts'
import { format, LOCALE_META, localeFromPathname, SUPPORTED_LOCALES } from './types.ts'

describe('matchLocale', () => {
  it.each([
    ['en-US', 'en'],
    ['TR_tr', 'tr'],
    ['de-AT', 'de'],
    ['ja-JP', 'ja'],
    ['zh', 'zh-Hans'],
    ['zh-CN', 'zh-Hans'],
    ['zh-SG', 'zh-Hans'],
    ['zh-Hans-HK', 'zh-Hans'],
    ['zh-CN-u-ca-chinese', 'zh-Hans'],
    ['zh-hansx', null],
    ['zh-TW', null],
    ['zh-Hant', null],
    ['pt', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['nl-NL', null],
    ['  ', null],
  ])('%s -> %s', (raw, expected) => {
    expect(matchLocale(raw)).toBe(expected)
  })
})

describe('format (I21)', () => {
  it('interpolates own keys and ignores prototype properties', () => {
    expect(format('Hello {name} ({n})', { name: 'Ocular', n: 12 })).toBe('Hello Ocular (12)')
    expect(format('{toString} {constructor} {missing}', {})).toBe('{toString} {constructor} {missing}')
  })
})

describe('locale parity & metadata (I20)', () => {
  const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

  it('all 10 locales match en keys, non-empty values, tuple shapes, and placeholders', async () => {
    const enKeys = Object.keys(en).sort()
    for (const code of SUPPORTED_LOCALES) {
      const msg = await loadMessages(code)
      expect(Object.keys(msg).sort(), `${code} keys`).toEqual(enKeys)
      for (const k of enKeys as (keyof typeof en)[]) {
        const ref = en[k]
        const val = msg[k]
        const ok = typeof ref === 'string'
          ? typeof val === 'string' && val.length > 0 && placeholders(val).join() === placeholders(ref).join()
          : Array.isArray(val) && val.length === ref.length
        expect(ok, `${code}.${k}`).toBe(true)
      }
      const { slug } = LOCALE_META[code]
      expect(slug ? localeFromPathname(`/${slug}/`) : code).toBe(code)
    }
  })
})

describe('renderLocaleHtml & plugin (I22a/I22b)', () => {
  it('does not interpret $& / $$ replacement patterns in translated strings', () => {
    const baseHtml = fs.readFileSync('index.html', 'utf8')
    const poisoned = { ...en, 'meta.title': 'Ocular $& $$ $1 Camera' }
    const out = renderLocaleHtml(baseHtml, 'en', poisoned)
    expect(out).toContain('<title>Ocular $&amp; $$ $1 Camera</title>')
  })

  it('emits all 10 locales + sitemap with /compare/ocular-vs-mood-camera/', () => {
    const baseHtml = fs.readFileSync('index.html', 'utf8')
    const emitted: Record<string, string> = {}
    const bundle: Record<string, { type: 'asset'; source: string }> = {
      'index.html': { type: 'asset', source: baseHtml },
    }
    const plugin = ocularStaticI18n()
    const hook = typeof plugin.generateBundle === 'function' ? plugin.generateBundle : plugin.generateBundle?.handler
    hook?.call(
      { emitFile: (f: { fileName: string; source: string }) => { emitted[f.fileName] = f.source }, error: (m: string) => { throw new Error(m) } } as never,
      {} as never,
      bundle as never,
      false,
    )
    expect(Object.keys(emitted)).toContain('sitemap.xml')
    expect(emitted['sitemap.xml']).toContain('/compare/ocular-vs-mood-camera/')
    expect(Object.keys(emitted).filter((k) => k.endsWith('/index.html'))).toHaveLength(9)
    expect(bundle['index.html'].source).toContain('hreflang="x-default"')
  })
})
