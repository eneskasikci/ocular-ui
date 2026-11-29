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
const STATIC_URLS = [
  ['/support/', '0.8'], ['/privacy/', '0.6'], ['/compare/ocular-vs-mood-camera/', '0.7'],
  ['/llms.txt', '0.7'], ['/llms-full.txt', '0.7'],
] as const
const STATIC_SUBPAGES = 'privacy|support|compare\\/ocular-vs-mood-camera'
const LOCALE_SLUGS = SUPPORTED_LOCALES.map((c) => LOCALE_META[c].slug).filter(Boolean)
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (ch) => ESC[ch])

function assertReplace(input: string, pattern: RegExp, replacement: string, label: string): string {
  if (!pattern.test(input)) throw new Error(`[ocular-static-i18n] Could not match ${label} in built index.html`)
  return input.replace(pattern, () => replacement)
}

const hreflangTags = (tag: 'link' | 'xhtml:link') => [
  ...SUPPORTED_LOCALES.map((c) => `    <${tag} rel="alternate" hreflang="${LOCALE_META[c].hreflang}" href="${localeUrl(c)}" />`),
  `    <${tag} rel="alternate" hreflang="x-default" href="${localeUrl('en')}" />`,
].join('\n')

function noscriptNav(label: string): string {
  const links = SUPPORTED_LOCALES.map((c) => {
    const { hreflang, htmlLang, label: text } = LOCALE_META[c]
    return `<a href="${localePath(c)}" hreflang="${hreflang}" lang="${htmlLang}" style="color:#e8832a">${escapeHtml(text)}</a>`
  }).join(' · ')
  return `        <nav aria-label="${escapeHtml(label)}" style="margin-top:16px;font-size:0.9rem">${links}</nav>`
}

function renderSitemapXml(): string {
  const xhtml = hreflangTags('xhtml:link')
  const locales = SUPPORTED_LOCALES.map(
    (c) => `  <url>\n    <loc>${localeUrl(c)}</loc>\n${xhtml}\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ).join('\n')
  const statics = STATIC_URLS.map(
    ([p, pri]) => `  <url>\n    <loc>${SITE_URL}${p}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${pri}</priority>\n  </url>`,
  ).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${locales}\n${statics}\n</urlset>\n`
}

function buildJsonLd(baseHtml: string, locale: Locale, m: Messages, url: string): string {
  const { htmlLang: inLanguage } = LOCALE_META[locale]
  const match = baseHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  if (!match) throw new Error('[ocular-static-i18n] Could not match JSON-LD script in built index.html')

  let data: unknown
  if (locale === 'en') {
    const parsed = JSON.parse(match[1]) as { '@graph'?: Array<Record<string, unknown>> }
    for (const node of parsed['@graph'] ?? []) {
      const t = node['@type']
      if (t === 'WebSite' || (Array.isArray(t) && (t.includes('MobileApplication') || t.includes('SoftwareApplication')))) {
        node.inLanguage = inLanguage
      }
    }
    data = parsed
  } else {
    const description = m['meta.description']
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${url}#website`, url, inLanguage, name: 'Ocular Camera', description },
        {
          '@type': ['MobileApplication', 'SoftwareApplication'], '@id': `${url}#app`, name: 'Ocular Camera',
          url, inLanguage, operatingSystem: 'iOS, iPadOS', applicationCategory: 'PhotographyApplication',
          description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
      ],
    }
  }
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/<\//g, '<\\/')}\n    </script>`
}

function buildNoscript(locale: Locale, m: Messages, baseHtml: string): string {
  if (locale === 'en') {
    const match = baseHtml.match(/<noscript>[\s\S]*?<\/noscript>/)
    if (!match) throw new Error('[ocular-static-i18n] Could not match <noscript> block in built index.html')
    return match[0].replace('href="/support"', 'href="/support/"').replace('href="/privacy"', 'href="/privacy/"')
      .replace('</main>', `${noscriptNav('Languages')}\n      </main>`)
  }
  const rows: readonly [string, string][] = [
    [m['recipes.heading'], m['recipes.customSlots']],
    [m['capture.heading'], m['capture.lede']],
    [m['raw.heading'], m['raw.lede']],
    [m['tiers.heading'], m['tiers.lede']],
    [m['privacy.heading'], `${m['privacy.lede']} (${m['privacy.chips'].join(' · ')})`],
  ]
  const list = rows.map(([h, b]) => `          <li><strong>${escapeHtml(h)}</strong> — ${escapeHtml(b)}</li>`).join('\n')
  return `<noscript>\n      <main style="max-width:760px;margin:0 auto;padding:96px 20px 64px;color:#f3f1ec;font-family:system-ui,-apple-system,sans-serif;line-height:1.6">\n        <h1>${escapeHtml(m['meta.title'])}</h1>\n        <p><strong>${escapeHtml(m['hero.headline'])}</strong> ${escapeHtml(m['hero.tagline'])} ${escapeHtml(m['hero.subline'])}</p>\n        <ul>\n${list}\n        </ul>\n        <p><a href="/support/" style="color:#e8832a">${escapeHtml(m['footer.support'])}</a> · <a href="/privacy/" style="color:#e8832a">${escapeHtml(m['footer.privacyPolicy'])}</a> · <a href="/llms.txt" style="color:#e8832a">LLM</a></p>\n${noscriptNav(m['a11y.language'])}\n      </main>\n    </noscript>`
}

export function renderLocaleHtml(baseHtml: string, locale: Locale, m: Messages, chunkHref?: string): string {
  const meta = LOCALE_META[locale]
  const url = localeUrl(locale)
  const title = escapeHtml(m['meta.title'])
  const desc = escapeHtml(m['meta.description'])
  const altOg = SUPPORTED_LOCALES.filter((c) => c !== locale)
    .map((c) => `    <meta property="og:locale:alternate" content="${LOCALE_META[c].ogLocale}" />`).join('\n')

  const rules: readonly [RegExp, string, string][] = [
    [/<html lang="en">/, `<html lang="${meta.htmlLang}">`, '<html lang>'],
    [/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, '<title>'],
    [/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${desc}" />`, 'meta[name="description"]'],
    [/<link rel="canonical" href="https:\/\/ocularcamera\.com\/" \/>/, `<link rel="canonical" href="${url}" />\n${hreflangTags('link')}`, 'link[rel="canonical"]'],
    [/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`, 'meta[property="og:title"]'],
    [/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${desc}" />`, 'meta[property="og:description"]'],
    [/<meta property="og:url" content="https:\/\/ocularcamera\.com\/" \/>/, `<meta property="og:url" content="${url}" />\n    <meta property="og:locale" content="${meta.ogLocale}" />\n${altOg}`, 'meta[property="og:url"]'],
    [/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`, 'meta[name="twitter:title"]'],
    [/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${desc}" />`, 'meta[name="twitter:description"]'],
    [/<script type="application\/ld\+json">[\s\S]*?<\/script>/, buildJsonLd(baseHtml, locale, m, url), 'JSON-LD script'],
    [/<noscript>[\s\S]*?<\/noscript>/, buildNoscript(locale, m, baseHtml), '<noscript>'],
  ]
  let html = rules.reduce((acc, [re, rep, label]) => assertReplace(acc, re, rep, label), baseHtml)
  if (chunkHref) html = assertReplace(html, /<\/head>/, `    <link rel="modulepreload" crossorigin href="${chunkHref}" />\n  </head>`, '</head>')
  return html
}

/** Generates localized static HTML shells, bidirectional hreflang, JSON-LD, and sitemap.xml. */
export function ocularStaticI18n(): Plugin {
  const slugs = LOCALE_SLUGS.join('|')
  const devRouteRe = new RegExp(`^\\/(?:${slugs})\\/?(\\?.*)?$`, 'i')
  const subpageRe = new RegExp(`^\\/(${STATIC_SUBPAGES})\\/?(\\?.*)?$`, 'i')
  const previewDirRe = new RegExp(`^\\/(${STATIC_SUBPAGES}|${slugs})\\/?(\\?.*)?$`, 'i')

  const devRewrite: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url === '/sitemap.xml') {
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/xml; charset=utf-8')
      res.end(renderSitemapXml())
      return
    }
    const sub = req.url?.match(subpageRe)
    const loc = !sub ? req.url?.match(devRouteRe) : null
    if (sub) req.url = `/${sub[1].toLowerCase()}/index.html${sub[2] ?? ''}`
    else if (loc) req.url = `/index.html${loc[1] ?? ''}`
    next()
  }

  const previewRewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const match = req.url?.match(previewDirRe)
    if (match) req.url = `/${match[1].toLowerCase()}/index.html${match[2] ?? ''}`
    next()
  }

  return {
    name: 'ocular-static-i18n',
    enforce: 'post',
    configureServer: (s) => { s.middlewares.use(devRewrite) },
    configurePreviewServer: (s) => { s.middlewares.use(previewRewrite) },
    generateBundle(_options, bundle) {
      const indexAsset = bundle['index.html']
      if (!indexAsset || indexAsset.type !== 'asset') this.error('[ocular-static-i18n] Missing built index.html asset')
      const baseHtml = typeof indexAsset.source === 'string' ? indexAsset.source : Buffer.from(indexAsset.source).toString('utf8')

      const chunkByLocale: Partial<Record<Locale, string>> = {}
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue
        const facade = item.facadeModuleId?.replace(/\\/g, '/') ?? ''
        const matched = SUPPORTED_LOCALES.find((c) => c !== 'en' && facade.endsWith(`/src/i18n/locales/${c}.ts`))
        if (matched) chunkByLocale[matched] = `/${item.fileName}`
      }

      indexAsset.source = renderLocaleHtml(baseHtml, 'en', MESSAGES.en)
      for (const code of SUPPORTED_LOCALES) {
        if (code === 'en') continue
        this.emitFile({ type: 'asset', fileName: `${LOCALE_META[code].slug}/index.html`, source: renderLocaleHtml(baseHtml, code, MESSAGES[code], chunkByLocale[code]) })
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemapXml() })
    },
  }
}
