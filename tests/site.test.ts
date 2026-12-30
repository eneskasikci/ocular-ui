/** Checks the built site in dist/. Run `npm run build` first. */
import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { LOCALES } from '../src/i18n/index.ts'
import routes from './routes.json' with { type: 'json' }

const dist = join(import.meta.dirname, '../dist')
const read = (file: string) => readFileSync(join(dist, file), 'utf8')
const decode = (text: string) =>
  text.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&#38;', '&').replaceAll('&#34;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
const find = (html: string, pattern: RegExp) => decode(html.match(pattern)?.[1] ?? '')
const pages = globSync('**/*.html', { cwd: dist }).map((file) => ({ file, html: read(file) }))
const own = pages.filter(({ file }) => !file.startsWith('angled'))

// routes.json records the pages that search engines had indexed before the redesign.
// The /film/ description is the one deliberate change: it asked which films are free, and now all are.
for (const route of routes) {
  test(`${route.path} keeps its address, title and description`, () => {
    const html = read(join(route.path, 'index.html'))
    assert.equal(find(html, /<title>(.*?)<\/title>/s), route.title)
    assert.equal(find(html, /<meta\s+name="description"\s+content="([^"]*)"/), route.description ?? '')
    assert.equal(find(html, /rel="canonical" href="([^"]*)"/), route.canonical)
    assert.equal(find(html, /<html lang="([^"]*)"/), route.lang)
    assert.doesNotMatch(html, /noindex/)
  })
}

test('the sitemap lists every indexed page and nothing else', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>https:\/\/ocularcamera\.com([^<]*)/g)].map(([, path]) => path)
  assert.deepEqual(listed, routes.map(({ path }) => path).filter((path) => !path.startsWith('/angled/')))
})

test('every sitemap entry has a valid last-changed date that is not in the future', () => {
  const entries = [...read('sitemap.xml').matchAll(/<url>.*?<\/url>/gs)].map(([entry]) => entry)
  const dates = entries.map((entry) => entry.match(/<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1])
  for (const [i, date] of dates.entries()) assert.ok(date && new Date(date) <= new Date(), entries[i])
})

test('every page offers the App Store banner, and the app has its App Store name', () => {
  for (const { file, html } of own) assert.ok(html.includes('<meta name="apple-itunes-app" content="app-id=6838634493">'), file)
  for (const { path } of LOCALES) {
    const [, json] = read(join(path, 'index.html')).match(/ld\+json">(.*?)<\/script>/s)!
    const app = JSON.parse(json!)['@graph'].find((node: { '@id'?: string }) => node['@id']?.endsWith('#app'))
    assert.equal(app.name, 'Ocular: Film Camera & Recipes', path)
    assert.deepEqual(app.alternateName, ['Ocular', 'Ocular Camera'], path)
  }
})

test('every home page links to all of its language versions', () => {
  for (const { path } of LOCALES) {
    const html = read(join(path, 'index.html'))
    for (const other of LOCALES) {
      assert.ok(html.includes(`hreflang="${other.lang}" href="https://ocularcamera.com${other.path}"`), `${path} → ${other.path}`)
    }
  }
})

test('section links from the earlier site still land', () => {
  for (const { path } of LOCALES) {
    const html = read(join(path, 'index.html'))
    for (const id of ['start', 'stocks', 'filmroll', 'prohud', 'darkroom', 'privacy']) {
      assert.ok(html.includes(` id="${id}"`), `${path}#${id}`)
    }
  }
})

test('redirects and files for crawlers are published', () => {
  const redirects = read('_redirects')
  for (const from of ['/en', '/zh', '/zh-Hans', '/pt-BR', '/dl', '/ig', '/tt']) assert.ok(redirects.includes(`${from} `), from)
  for (const file of ['_headers', '404.html', 'robots.txt', 'llms.txt', 'llms-full.txt', 'og-image.jpg']) {
    assert.ok(existsSync(join(dist, file)), file)
  }
})

test('every local link and file resolves', () => {
  // The photos are personal and stay out of git, so a fresh checkout cannot check them. deploy.sh requires them.
  const havePhotos = existsSync(join(dist, 'photos')) || process.env.REQUIRE_PHOTOS === '1'
  const css = globSync('assets/*.css', { cwd: dist }).map((file) => ({ file, html: read(file) }))
  const missing = new Set<string>()
  for (const { file, html } of [...pages, ...css]) {
    const urls = [
      ...[...html.matchAll(/\s(?:href|src|data-photo|data-page)="(\/[^"]*)"/g)].map(([, url]) => url!),
      ...[...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap(([, set]) => set!.split(', ').map((entry) => entry.split(' ')[0]!)),
      ...[...html.matchAll(/url\(["']?(\/[^"')]*)/g)].map(([, url]) => url!),
    ]
    for (const url of urls) {
      const path = url.replace(/[?#].*/, '')
      if (path.startsWith('/photos/') && !havePhotos) continue
      if (!existsSync(join(dist, path.endsWith('/') ? `${path}index.html` : path))) missing.add(`${file}: ${url}`)
    }
  }
  assert.deepEqual([...missing], [])
})

test('pages follow the content security policy: no inline scripts and no data: fonts', () => {
  for (const { file, html } of pages) {
    const inline = [...html.matchAll(/<script\b([^>]*)>/g)].filter(([, attributes]) => !/\ssrc=|ld\+json/.test(attributes!))
    assert.deepEqual(inline.map(([tag]) => tag), [], file)
    assert.doesNotMatch(html, /\son\w+="/, file)
  }
  for (const file of globSync('assets/*.css', { cwd: dist })) assert.doesNotMatch(read(file), /url\(["']?data:font/, file)
})

test('structured data parses, and each page has one h1', () => {
  for (const { file, html } of own) {
    for (const [, json] of html.matchAll(/ld\+json">(.*?)<\/script>/gs)) assert.ok(JSON.parse(json!)['@graph'].length, file)
    assert.equal(html.match(/<h1\b/g)?.length, 1, file)
  }
})

test('no page still states the earlier plan, with three free films', () => {
  const texts = [...own, ...['llms.txt', 'llms-full.txt'].map((file) => ({ file, html: read(file) }))]
  for (const { file, html } of texts) {
    assert.doesNotMatch(html, /\b(3|three) (free )?(film )?(looks|stocks|films)\b|STD, CC,? (and )?AC\)|first three are free/i, file)
  }
})

test('the recipe library lists every recipe with the correct access level', () => {
  const library = read('recipes/index.html')
  const rows = [...library.matchAll(/<li id="r(\d+)"[^>]*>(.*?)<\/li>/gs)]
  assert.equal(rows.length, 38)
  for (const [index, row] of rows.entries()) {
    const slot = Number(row[1])
    assert.equal(slot, index + 1)
    assert.ok(row[2]!.includes(index < 3 ? '>Included<' : '>Pro<'))
    const spectral = slot === 4 || slot >= 21
    assert.equal(row[2]!.includes('class="chip"'), !spectral, `R${slot} chip`)
  }
  // Names only: the settings behind a recipe are not published.
  assert.doesNotMatch(library, /<details|Dynamic range|Base film ·/)
  assert.doesNotMatch(library, /Last Light|monthly/i)
  assert.match(library, /Pastel 400H/)
  const spec = readFileSync(join(import.meta.dirname, '../src/generated/ocularSpec.ts'), 'utf8')
  const stockNames = /\b(pro400h|portra400|portra160|portra800|gold200|ektar100|vision500|c200|velvia50|chrome100|triX|triXSoft|triXHard|triXPush|doubleX|doubleXSoft|doubleXHard)\b/
  assert.doesNotMatch(spec, stockNames)
  assert.doesNotMatch(library, stockNames)
  assert.equal(read('film/compare/index.html').match(/<option /g)?.length, 24)
})

test('alternatives pages reflect Ocular 2.0 and cross-link cleanly', () => {
  const slugs = ['vsco', 'halide', 'lightroom-mobile', 'apple-camera', 'mood-camera', 'dazz-cam']
  const hub = read('alternatives/index.html')
  for (const slug of slugs) assert.ok(hub.includes(`href="/alternatives/${slug}/"`), slug)
  assert.ok(hub.includes('href="/recipes/"'))
  assert.ok(hub.includes('href="/film/compare/"'))

  for (const slug of slugs) {
    const html = read(`alternatives/${slug}/index.html`)
    assert.match(html, /\b38 curated recipes\b/, slug)
    assert.match(html, /\.cube/, slug)
    assert.ok(html.includes('href="/recipes/"'), `${slug} → /recipes/`)
    assert.ok(html.includes('href="/film/compare/"'), `${slug} → /film/compare/`)
    for (const other of slugs.filter((item) => item !== slug)) {
      assert.ok(html.includes(`href="/alternatives/${other}/"`), `${slug} → ${other}`)
    }
    assert.doesNotMatch(html, /35mm darkroom strip|Not as headline features|12 built-in looks plus 7 custom recipe slots/, slug)
  }

  for (const slug of ['mood-camera', 'dazz-cam']) {
    assert.match(read(`alternatives/${slug}/index.html`), /its US App Store page<\/a>, read on \w+ \d+, \d{4}/, slug)
  }
  assert.match(read('alternatives/halide/index.html'), /live focus peaking during manual focus/i)
})

test('faq and support pages reflect Ocular 2.0', () => {
  const faq = read('faq/index.html')
  const support = read('support/index.html')

  for (const [name, html] of [['faq', faq], ['support', support]] as const) {
    assert.match(html, /\b38\b/, name)
    assert.match(html, /\.cube/, name)
    assert.match(html, /Membership/, name)
    assert.match(html, /Restore purchases/, name)
    assert.doesNotMatch(
      html,
      /press and hold ORIG|35mm strip|trailing thumb rail|Settings, then Restore Purchases|Settings → Restore Purchases|Settings &rarr; Restore Purchases|scrub a live split comparison|Manage Subscription/,
      name,
    )
  }

  assert.ok(faq.includes('href="/recipes/"'))
  assert.ok(faq.includes('href="/film/compare/"'))
  assert.ok(faq.includes('href="/alternatives/"'))
  assert.match(faq, /focus peaking/i)
  assert.match(faq, /\bQR\b/)
})
