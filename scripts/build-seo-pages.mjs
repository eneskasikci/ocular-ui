// Renders static SEO pages into public/ and writes scripts/seo-urls.json for the sitemap.
// Run: node scripts/build-seo-pages.mjs (also runs as part of `npm run build`).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALTERNATIVES, FAQ, LOOKS } from './seo-content.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://ocularcamera.com'
const STORE = 'https://apps.apple.com/app/apple-store/id6838634493?pt=129860012&mt=8'
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c])
const storeUrl = (campaign) => `${STORE}&ct=${campaign.slice(0, 40)}`
const jsonLd = (data) => `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/<\//g, '<\\/')}\n  </script>`

// Reuse the header/footer markup of the hand-written support page so all pages match.
const support = readFileSync(join(ROOT, 'public/support/index.html'), 'utf8')
const header = support.slice(support.indexOf('<header'), support.indexOf('</header>') + 9)
  .replace(' aria-current="page"', '')
const footer = support.slice(support.indexOf('<footer'), support.indexOf('</footer>') + 9)
  .replace(
    '<a href="/support/">Support</a>',
    '<a href="/film/">Film looks</a>\n        <a href="/alternatives/">Compare</a>\n        <a href="/faq/">FAQ</a>\n        <a href="/support/">Support</a>',
  )

const appButton = (campaign, label = 'Download on the App Store') =>
  `<a class="btn btn-primary" href="${esc(storeUrl(campaign))}">${label}</a>`

const pricing = `<section class="prose-section" aria-labelledby="pricing-h">
        <h2 id="pricing-h">Pricing</h2>
        <p><strong>Free:</strong> full capture, manual controls, 3 film looks (STD, CC, AC) and custom recipe slot C1. <strong>Ocular Pro:</strong> all 12 looks and slots C1 to C7, as a monthly or annual subscription (annual starts with a 7-day free trial) or a Lifetime purchase. Current prices are shown in the App Store.</p>
      </section>`

function page({ path, title, desc, body, schema = [], ct, appLabel }) {
  const url = `${SITE}${path}`
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ocular Camera">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  ${jsonLd({ '@context': 'https://schema.org', '@graph': schema })}
</head>
<body>
  ${header}

  <main>
    <div class="container">
${body}
      <div class="cta-row">${appButton(ct, appLabel)}<a class="btn btn-secondary" href="/">See all features</a></div>
    </div>
  </main>

  ${footer}
</body>
</html>
`
}

const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
})
const faqSchema = (qa) => ({
  '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})
const faqHtml = (qa) =>
  `<div class="faq-list">\n${qa.map(([q, a], i) => `          <details class="faq-item"${i === 0 ? ' open' : ''}>\n            <summary>${esc(q)}</summary>\n            <div class="faq-body"><p>${esc(a)}</p></div>\n          </details>`).join('\n')}\n        </div>`
const crumbNav = (items) =>
  `<p class="meta-line">${items.map(([n, p]) => (p ? `<a href="${p}">${esc(n)}</a>` : esc(n))).join(' / ')}</p>`

const pages = []
const add = (p) => pages.push(p)

// ---- Film look pages ----
for (const look of LOOKS) {
  const path = `/film/${look.slug}/`
  const tier = look.pro ? 'Ocular Pro' : 'Free'
  const title = `${look.name} (${look.code}) Film Look for iPhone | Ocular Camera`
  const desc = `${look.name} is one of 12 live film looks in Ocular Camera for iPhone and iPad. ${look.summary} Includes a starting recipe for white balance, tone, dynamic range and grain.`
  const r = look.recipe
  const others = LOOKS.filter((l) => l.slug !== look.slug).map((l) => `<li><a href="/film/${l.slug}/">${esc(l.name)} (${l.code})</a></li>`).join('')
  const qa = [
    [`Is ${look.name} free in Ocular Camera?`, look.pro ? `${look.name} (${look.code}) is part of Ocular Pro, which unlocks all 12 film looks. The free tier includes STD, CC and AC.` : `Yes. ${look.name} (${look.code}) is one of the 3 film looks in the free tier, alongside the other free looks.`],
    [`What is ${look.name} best for?`, `${look.name} suits ${look.best.join(', ')}.`],
    [`Can I apply ${look.name} after shooting RAW?`, 'Yes. Shoot RAW or Apple ProRAW, open the photo in the Ocular darkroom, and switch to this look on the 35mm strip without touching the original file.'],
  ]
  const crumb = [['Home', '/'], ['Film looks', '/film/'], [look.name, null]]
  const body = `      ${crumbNav(crumb)}
      <h1>${esc(look.name)} film look for iPhone <span class="meta-line" style="display:inline">(${look.code})</span></h1>
      <p class="lead">${esc(look.summary)} ${esc(look.angle)}</p>
      <ul class="tags"><li>${look.code}</li><li>${tier}</li><li>Live in the viewfinder</li><li>RAW re-developable</li></ul>
${look.img ? `      <p><img src="/photos/${look.img}.webp" alt="Sample frame shot with the ${esc(look.name)} (${look.code}) film look in Ocular Camera" width="640" loading="lazy" style="max-width:100%;height:auto;border-radius:12px"></p>\n` : ''}
      <section class="prose-section" aria-labelledby="best-h">
        <h2 id="best-h">What ${esc(look.name)} is best for</h2>
        <ul>${look.best.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      </section>

      <section class="prose-section" aria-labelledby="recipe-h">
        <h2 id="recipe-h">A starting recipe for ${esc(look.name)}</h2>
        <p>Save this as a custom recipe (C1 is free) and adjust to the scene. These are suggested starting values, not fixed settings.</p>
        <ul>
          <li><strong>Base look:</strong> ${look.code} ${esc(look.name)}</li>
          <li><strong>White balance:</strong> ${r.wb}</li>
          <li><strong>Highlight tone:</strong> ${r.hi} &middot; <strong>Shadow tone:</strong> ${r.sh}</li>
          <li><strong>Dynamic range:</strong> ${r.dr}</li>
          <li><strong>Film grain:</strong> ${r.grain}${look.pro ? ` &middot; <strong>Halation:</strong> ${r.halation}` : ''}</li>
        </ul>
      </section>

      ${pricing}

      <section class="prose-section" aria-labelledby="faq-h">
        <h2 id="faq-h">Questions about ${esc(look.name)}</h2>
        ${faqHtml(qa)}
      </section>

      <section class="prose-section" aria-labelledby="more-h">
        <h2 id="more-h">More film looks</h2>
        <ul class="tags">${others}</ul>
      </section>`
  add({
    path, priority: '0.7',
    html: page({
      path, title, desc, body, ct: `film-${look.slug}`,
      schema: [crumbs(crumb.map(([n, p]) => [n, p ?? path])), faqSchema(qa)],
    }),
  })
}

// ---- Film hub ----
{
  const path = '/film/'
  const title = '12 Film Looks for iPhone: STD, CC, AC, CN and More | Ocular Camera'
  const desc = 'All 12 live analog film looks in Ocular Camera for iPhone and iPad, with what each is best for, which are free, and a starting recipe for each.'
  const crumb = [['Home', '/'], ['Film looks', null]]
  const body = `      ${crumbNav(crumb)}
      <h1>12 film looks for iPhone and iPad</h1>
      <p class="lead">Every look previews live in the Ocular viewfinder, saves in your recipe, and can be swapped later on any RAW photo. The first three are free.</p>
      <ul>${LOOKS.map((l) => `<li><a href="/film/${l.slug}/"><strong>${esc(l.name)} (${l.code})</strong></a>: ${esc(l.summary)} <em>${l.pro ? 'Pro' : 'Free'}</em></li>`).join('\n        ')}</ul>
      ${pricing}`
  add({ path, priority: '0.8', html: page({ path, title, desc, body, ct: 'film-hub', schema: [crumbs([['Home', '/'], ['Film looks', path]])] }) })
}

// ---- Alternatives ----
for (const alt of ALTERNATIVES) {
  const path = `/alternatives/${alt.slug}/`
  const crumb = [['Home', '/'], ['Compare', '/alternatives/'], [alt.name, null]]
  const body = `      ${crumbNav(crumb)}
      <h1>${esc(alt.h1)}</h1>
      <p class="lead">${esc(alt.verdict)}</p>

      <section class="prose-section" aria-labelledby="cmp-h">
        <h2 id="cmp-h">Ocular vs ${esc(alt.name)} at a glance</h2>
        <div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:520px">
          <thead><tr><th style="text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-strong)"></th><th style="text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-strong)">${esc(alt.name)}</th><th style="text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-strong)">Ocular Camera</th></tr></thead>
          <tbody>${alt.rows.map(([a, b, c]) => `<tr><th scope="row" style="text-align:left;padding:10px 8px;border-bottom:1px solid var(--border);font-weight:600">${esc(a)}</th><td style="padding:10px 8px;border-bottom:1px solid var(--border);color:var(--ink-muted)">${esc(b)}</td><td style="padding:10px 8px;border-bottom:1px solid var(--border);color:var(--ink-muted)">${esc(c)}</td></tr>`).join('')}</tbody>
        </table></div>
        <p class="fineprint">Comparison reflects general positioning and may change as apps update. Check each app's App Store page for current features and pricing. ${esc(alt.name)} and other names belong to their owners; Ocular is not affiliated with them.</p>
      </section>

      <section class="prose-section" aria-labelledby="pick-h">
        <h2 id="pick-h">Which should you pick?</h2>
        <p>${esc(alt.pick)}</p>
      </section>

      ${pricing}

      <section class="prose-section" aria-labelledby="faq-h">
        <h2 id="faq-h">Common questions</h2>
        ${faqHtml(alt.faq)}
      </section>

      <p class="meta-line">Related: <a href="/film/">all 12 film looks</a> &middot; <a href="/faq/">FAQ</a></p>`
  add({
    path, priority: '0.8',
    html: page({ path, title: alt.title, desc: alt.desc, body, ct: `alt-${alt.slug}`, schema: [crumbs(crumb.map(([n, p]) => [n, p ?? path])), faqSchema(alt.faq)] }),
  })
}

// ---- Alternatives hub ----
{
  const path = '/alternatives/'
  const title = 'Ocular Camera Alternatives and Comparisons for iPhone'
  const desc = 'How Ocular Camera compares with VSCO, Halide, Lightroom Mobile and the Apple Camera app for film looks, RAW capture and privacy on iPhone.'
  const body = `      ${crumbNav([['Home', '/'], ['Compare', null]])}
      <h1>Ocular Camera compared</h1>
      <p class="lead">Honest side-by-sides for people choosing a film-look camera on iPhone.</p>
      <ul>${ALTERNATIVES.map((a) => `<li><a href="/alternatives/${a.slug}/"><strong>Ocular vs ${esc(a.name)}</strong></a>: ${esc(a.desc)}</li>`).join('\n        ')}</ul>
      ${pricing}`
  add({ path, priority: '0.7', html: page({ path, title, desc, body, ct: 'alt-hub', schema: [crumbs([['Home', '/'], ['Compare', path]])] }) })
}

// ---- FAQ ----
{
  const path = '/faq/'
  const title = 'Film Camera App FAQ: Recipes, RAW, Pricing and Privacy | Ocular Camera'
  const desc = 'Answers about film recipe camera apps for iPhone: live film looks, RAW and ProRAW, custom recipes, free vs Pro, privacy and restoring purchases in Ocular Camera.'
  const body = `      ${crumbNav([['Home', '/'], ['FAQ', null]])}
      <h1>Film camera app FAQ</h1>
      <p class="lead">Short answers about film recipes, RAW capture, pricing and privacy in Ocular Camera. For account or purchase problems, see <a href="/support/">Support</a>.</p>
      <section aria-labelledby="faq-h"><h2 id="faq-h">Frequently asked questions</h2>
        ${faqHtml(FAQ)}
      </section>
      ${pricing}`
  add({ path, priority: '0.8', html: page({ path, title, desc, body, ct: 'faq', schema: [crumbs([['Home', '/'], ['FAQ', path]]), faqSchema(FAQ)] }) })
}

// ---- Write ----
for (const dir of ['film', 'alternatives', 'faq']) rmSync(join(ROOT, 'public', dir), { recursive: true, force: true })
for (const { path, html } of pages) {
  const dir = join(ROOT, 'public', path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}
writeFileSync(join(ROOT, 'scripts/seo-urls.json'), `${JSON.stringify(pages.map(({ path, priority }) => [path, priority]), null, 2)}\n`)
console.log(`[seo] wrote ${pages.length} pages`)
