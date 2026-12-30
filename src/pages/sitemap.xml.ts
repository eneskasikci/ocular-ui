import { ALTERNATIVES } from '../data/alternatives.ts'
import { FILMS, filmPath } from '../data/films.ts'
import { absolute, LOCALES } from '../i18n/index.ts'

// `updated` is the day the page's text, links or structured data last changed. Set it by hand with such a change:
// a build date would mark every page as new, and git only knows when a shared source file changed.
const HOME_UPDATED = '2026-12-30'
const PAGES: [path: string, priority: string, updated: string][] = [
  ['/support/', '0.8', '2026-12-29'],
  ['/privacy/', '0.6', '2026-12-29'],
  ...FILMS.map((film): [string, string, string] => [filmPath(film), '0.7', '2026-12-29']),
  ['/film/', '0.8', '2026-12-29'],
  ...ALTERNATIVES.map(({ slug, updated }): [string, string, string] => [`/alternatives/${slug}/`, '0.8', updated]),
  ['/alternatives/', '0.7', '2026-12-30'],
  ['/faq/', '0.8', '2026-12-29'],
  ['/recipes/', '0.9', '2026-12-29'],
  ['/film/compare/', '0.9', '2026-12-29'],
]

const alternates = [...LOCALES.map(({ lang, path }) => [lang, path] as const), ['x-default', '/'] as const]
  .map(([lang, path]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(path)}" />`)
  .join('\n')

const url = (path: string, updated: string, frequency: string, priority: string, extra = '') =>
  `  <url>\n    <loc>${absolute(path)}</loc>\n    <lastmod>${updated}</lastmod>\n${extra}    <changefreq>${frequency}</changefreq>\n    <priority>${priority}</priority>\n  </url>`

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LOCALES.map(({ path }) => url(path, HOME_UPDATED, 'weekly', '1.0', `${alternates}\n`)).join('\n')}
${PAGES.map(([path, priority, updated]) => url(path, updated, 'monthly', priority)).join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
