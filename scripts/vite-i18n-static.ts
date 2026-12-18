import { readFileSync } from 'node:fs'
import type { Connect, Plugin } from 'vite'
import { SITE_URL } from '../src/config.ts'
import de from '../src/i18n/locales/de.ts'
import en from '../src/i18n/locales/en.ts'
import es from '../src/i18n/locales/es.ts'
import fr from '../src/i18n/locales/fr.ts'
import it from '../src/i18n/locales/it.ts'
import ja from '../src/i18n/locales/ja.ts'
import ko from '../src/i18n/locales/ko.ts'
import ptBR from '../src/i18n/locales/pt-BR.ts'
import tr from '../src/i18n/locales/tr.ts'
import zhHans from '../src/i18n/locales/zh-Hans.ts'
import { LOCALE_META, localePath, localeUrl, SUPPORTED_LOCALES, type Locale, type Messages } from '../src/i18n/types.ts'

const MESSAGES: Record<Locale, Messages> = { en, tr, de, fr, es, it, ja, ko, 'zh-Hans': zhHans, 'pt-BR': ptBR }
const STATIC_URLS: ReadonlyArray<readonly [string, string]> = [['/support/', '0.8'], ['/privacy/', '0.6'], ...(JSON.parse(readFileSync(new URL('./seo-urls.json', import.meta.url), 'utf8')) as Array<[string, string]>), ['/llms.txt', '0.7'], ['/llms-full.txt', '0.7']]
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => ESC[ch])
const hreflangTags = (tag: 'link' | 'xhtml:link') => [
  ...SUPPORTED_LOCALES.map((c) => `    <${tag} rel="alternate" hreflang="${LOCALE_META[c].hreflang}" href="${localeUrl(c)}" />`),
  `    <${tag} rel="alternate" hreflang="x-default" href="${localeUrl('en')}" />`,
].join('\n')
const noscriptNav = (label: string) =>
  `        <nav aria-label="${esc(label)}" style="margin-top:16px;font-size:0.9rem">${SUPPORTED_LOCALES.map((c) => `<a href="${localePath(c)}" hreflang="${LOCALE_META[c].hreflang}" lang="${LOCALE_META[c].htmlLang}" style="color:#e8832a">${esc(LOCALE_META[c].label)}</a>`).join(' · ')}</nav>`
const renderSitemapXml = () => [
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...SUPPORTED_LOCALES.map((c) => `  <url>\n    <loc>${localeUrl(c)}</loc>\n${hreflangTags('xhtml:link')}\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`),
  ...STATIC_URLS.map(([p, pri]) => `  <url>\n    <loc>${SITE_URL}${p}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${pri}</priority>\n  </url>`),
  '</urlset>\n',
].join('\n')

function buildJsonLd(baseHtml: string, locale: Locale, m: Messages, url: string): string {
  const { htmlLang: inLanguage } = LOCALE_META[locale], match = baseHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  if (!match) throw new Error('[ocular-static-i18n] Could not match JSON-LD script in built index.html')
  let data: unknown
  if (locale === 'en') {
    const parsed = JSON.parse(match[1]) as { '@graph'?: Array<Record<string, unknown>> }
    for (const n of parsed['@graph'] ?? []) if (n['@type'] === 'WebSite' || (Array.isArray(n['@type']) && (n['@type'].includes('MobileApplication') || n['@type'].includes('SoftwareApplication')))) n.inLanguage = inLanguage
    data = parsed
  } else {
    const description = m['meta.description']
    data = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': `${url}#website`, url, inLanguage, name: 'Ocular Camera', description },
      { '@type': ['MobileApplication', 'SoftwareApplication'], '@id': `${url}#app`, name: 'Ocular Camera', url, inLanguage, operatingSystem: 'iOS, iPadOS', applicationCategory: 'PhotographyApplication', description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    ] }
  }
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/<\//g, '<\\/')}\n    </script>`
}

function buildNoscript(locale: Locale, m: Messages, baseHtml: string): string {
  if (locale === 'en') {
    const match = baseHtml.match(/<noscript>[\s\S]*?<\/noscript>/)
    if (!match) throw new Error('[ocular-static-i18n] Could not match <noscript> block in built index.html')
    return match[0].replace('href="/support"', 'href="/support/"').replace('href="/privacy"', 'href="/privacy/"').replace('</main>', `${noscriptNav('Languages')}\n      </main>`)
  }
  const list = [[m['recipes.heading'], m['recipes.customSlots']], [m['capture.heading'], m['capture.lede']], [m['raw.heading'], m['raw.lede']], [m['tiers.heading'], m['tiers.lede']], [m['privacy.heading'], `${m['privacy.lede']} (${m['privacy.chips'].join(' · ')})`]]
    .map(([h, b]) => `          <li><strong>${esc(h)}</strong> — ${esc(b)}</li>`).join('\n')
  return `<noscript>\n      <main style="max-width:760px;margin:0 auto;padding:96px 20px 64px;color:#f3f1ec;font-family:system-ui,-apple-system,sans-serif;line-height:1.6">\n        <h1>${esc(m['meta.title'])}</h1>\n        <p><strong>${esc(m['hero.headline'])}</strong> ${esc(m['hero.tagline'])} ${esc(m['hero.subline'])}</p>\n        <ul>\n${list}\n        </ul>\n        <p><a href="/support/" style="color:#e8832a">${esc(m['footer.support'])}</a> · <a href="/privacy/" style="color:#e8832a">${esc(m['footer.privacyPolicy'])}</a> · <a href="/llms.txt" style="color:#e8832a">LLM</a></p>\n${noscriptNav(m['a11y.language'])}\n      </main>\n    </noscript>`
}

export function renderLocaleHtml(baseHtml: string, locale: Locale, m: Messages, chunkHref?: string): string {
  const meta = LOCALE_META[locale], url = localeUrl(locale), [title, desc] = [esc(m['meta.title']), esc(m['meta.description'])]
  const altOg = SUPPORTED_LOCALES.filter((c) => c !== locale).map((c) => `    <meta property="og:locale:alternate" content="${LOCALE_META[c].ogLocale}" />`).join('\n')
  const rules: readonly [RegExp, string][] = [
    [/<html lang="en">/, `<html lang="${meta.htmlLang}">`], [/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`],
    [/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${desc}" />`],
    [/<link rel="canonical" href="https:\/\/ocularcamera\.com\/" \/>/, `<link rel="canonical" href="${url}" />\n${hreflangTags('link')}`],
    [/<meta property="og:url" content="https:\/\/ocularcamera\.com\/" \/>/, `<meta property="og:url" content="${url}" />\n    <meta property="og:locale" content="${meta.ogLocale}" />\n${altOg}`],
    ...(['og', 'twitter'] as const).flatMap((p): [RegExp, string][] => [
      [new RegExp(`<meta\\s+(?:property|name)="${p}:title"\\s+content="[^"]*"\\s*\\/>`), `<meta ${p === 'og' ? 'property' : 'name'}="${p}:title" content="${title}" />`],
      [new RegExp(`<meta\\s+(?:property|name)="${p}:description"\\s+content="[^"]*"\\s*\\/>`), `<meta ${p === 'og' ? 'property' : 'name'}="${p}:description" content="${desc}" />`],
    ]),
    [/<script type="application\/ld\+json">[\s\S]*?<\/script>/, buildJsonLd(baseHtml, locale, m, url)],
    [/<noscript>[\s\S]*?<\/noscript>/, buildNoscript(locale, m, baseHtml)],
  ]
  const html = rules.reduce((acc, [re, rep]) => {
    if (!re.test(acc)) throw new Error(`[ocular-static-i18n] Could not match ${re.source} in built index.html`)
    return acc.replace(re, () => rep)
  }, baseHtml)
  return chunkHref ? html.replace(/<\/head>/, () => `    <link rel="modulepreload" crossorigin href="${chunkHref}" />\n  </head>`) : html
}

/** Generates localized static HTML shells, bidirectional hreflang, JSON-LD, and sitemap.xml. */
export function ocularStaticI18n(): Plugin {
  const slugs = SUPPORTED_LOCALES.map((c) => LOCALE_META[c].slug).filter(Boolean).join('|')
  const pages = 'privacy|support|faq|(?:film|alternatives)(?:\\/[\\w-]+)?'
  const makeMw = (re: RegExp, isDev: boolean): Connect.NextHandleFunction => (req, res, next) => {
    if (isDev && req.url === '/sitemap.xml') { res.statusCode = 200; res.setHeader('Content-Type', 'application/xml; charset=utf-8'); res.end(renderSitemapXml()); return }
    const m = req.url?.match(re)
    if (m) req.url = m[1] ? `/${m[1].toLowerCase()}/index.html${m[2] ?? ''}` : `/index.html${m[2] ?? ''}`
    next()
  }
  return {
    name: 'ocular-static-i18n', enforce: 'post',
    configureServer: (s) => { s.middlewares.use(makeMw(new RegExp(`^\\/(?:(${pages})|(?:${slugs}))\\/?(\\?.*)?$`, 'i'), true)) },
    configurePreviewServer: (s) => { s.middlewares.use(makeMw(new RegExp(`^\\/(${pages}|${slugs})\\/?(\\?.*)?$`, 'i'), false)) },
    generateBundle(_options, bundle) {
      const indexAsset = bundle['index.html']
      if (!indexAsset || indexAsset.type !== 'asset') this.error('[ocular-static-i18n] Missing built index.html asset')
      const baseHtml = typeof indexAsset.source === 'string' ? indexAsset.source : Buffer.from(indexAsset.source).toString('utf8')
      const chunkByLocale: Partial<Record<Locale, string>> = {}
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue
        const matched = SUPPORTED_LOCALES.find((c) => c !== 'en' && (item.facadeModuleId?.replace(/\\/g, '/') ?? '').endsWith(`/src/i18n/locales/${c}.ts`))
        if (matched) chunkByLocale[matched] = `/${item.fileName}`
      }
      indexAsset.source = renderLocaleHtml(baseHtml, 'en', MESSAGES.en)
      for (const code of SUPPORTED_LOCALES) if (code !== 'en') this.emitFile({ type: 'asset', fileName: `${LOCALE_META[code].slug}/index.html`, source: renderLocaleHtml(baseHtml, code, MESSAGES[code], chunkByLocale[code]) })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemapXml() })
    },
  }
}
