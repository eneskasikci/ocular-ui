import { ALTERNATIVES } from '../data/alternatives.ts'
import { FILMS, filmPath } from '../data/films.ts'
import { absolute, LOCALES } from '../i18n/index.ts'

const PAGES: [path: string, priority: string][] = [
  ['/support/', '0.8'],
  ['/privacy/', '0.6'],
  ...FILMS.map((film): [string, string] => [filmPath(film), '0.7']),
  ['/film/', '0.8'],
  ...ALTERNATIVES.map(({ slug }): [string, string] => [`/alternatives/${slug}/`, '0.8']),
  ['/alternatives/', '0.7'],
  ['/faq/', '0.8'],
  ['/recipes/', '0.9'],
  ['/film/compare/', '0.9'],
]

const alternates = [...LOCALES.map(({ lang, path }) => [lang, path] as const), ['x-default', '/'] as const]
  .map(([lang, path]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(path)}" />`)
  .join('\n')

const url = (path: string, frequency: string, priority: string, extra = '') =>
  `  <url>\n    <loc>${absolute(path)}</loc>\n${extra}    <changefreq>${frequency}</changefreq>\n    <priority>${priority}</priority>\n  </url>`

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LOCALES.map(({ path }) => url(path, 'weekly', '1.0', `${alternates}\n`)).join('\n')}
${PAGES.map(([path, priority]) => url(path, 'monthly', priority)).join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
