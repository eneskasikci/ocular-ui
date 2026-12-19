import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const sizes = [
  [375, 667],
  [390, 844],
  [1024, 768],
  [1366, 768],
  [1440, 900],
]
const withPhotos = existsSync('dist/photos/stock-proof-std.webp')
const browser = await chromium.launch()
const server = await preview({ preview: { host: '127.0.0.1', port: 4173 } })
const baseURL = server.resolvedUrls.local[0]
const errors = []

async function check([width, height], reducedMotion = 'no-preference') {
  const page = await browser.newPage({ baseURL, viewport: { width, height }, reducedMotion })
  page.setDefaultTimeout(9000)
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/#stocks')
  await page.waitForSelector('#stocks fieldset')
  await page.evaluate(() => document.fonts.ready)
  const buttons = page.locator('#stocks fieldset button')
  assert.equal(await buttons.count(), 5)
  // A translated or clipped frame can have a valid URL while all controls are unreachable.
  await page.waitForFunction(() =>
    [...document.querySelectorAll('#stocks fieldset button')].every((button) => {
      const box = button.getBoundingClientRect()
      return [box.left + 4, box.right - 4].every((x) =>
        [box.top + 5, box.bottom - 5].every((y) => button.contains(document.elementFromPoint(x, y))),
      )
    }),
  )
  await buttons.first().press('ArrowRight')
  assert.equal(await buttons.nth(1).getAttribute('aria-pressed'), 'true')
  assert(await buttons.nth(1).evaluate((el) => el === document.activeElement))
  if (withPhotos) await page.locator('#stocks img:not([aria-hidden="true"])').evaluate((img) => img.decode())
  assert(await page.locator('header a[href*="apps.apple.com/app/apple-store/id6838634493"]').isVisible())
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  if (width < 1280) await page.getByRole('button', { name: 'Film strip navigation' }).click()
  await page.getByRole('button', { name: 'Darkroom', exact: true }).click()
  await page.waitForFunction(
    () =>
      location.hash === '#darkroom' &&
      document.querySelector('#darkroom input').getBoundingClientRect().top >= 70 &&
      document.querySelector('#darkroom input').getBoundingClientRect().top +
        document.querySelector('#darkroom input').offsetHeight / 2 <
        innerHeight,
  )
  await page.locator('#darkroom button:visible').first().click()
  const range = page.locator('dialog[open] input')
  await range.press('End')
  assert.equal(await range.inputValue(), '100')
  await page.keyboard.press('Escape')
  await page.locator('dialog[open]').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Select language' }).click()
  await page.locator('header a[hreflang="de"][href$="#darkroom"]').click()
  await page.waitForURL('**/de/#darkroom')
  await page.waitForSelector('html[lang="de"] #darkroom')
  if (reducedMotion === 'reduce')
    assert.equal(await page.locator('[data-page], .slideshow-track-drift').count(), 0)
  await page.close()
  console.log('Passed', width, height, reducedMotion)
}
try {
  for (const viewport of sizes) await check(viewport)
  await check([1440, 900], 'reduce')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
