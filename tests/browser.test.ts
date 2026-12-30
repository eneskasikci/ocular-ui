/** Uses the built site as a visitor would, with the live headers from public/_headers. Run `npm run build` first. */
import assert from 'node:assert/strict'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'
import { after, before, test } from 'node:test'
import { chromium, webkit, type Browser, type Page } from 'playwright'

const dist = join(import.meta.dirname, '../dist')
const havePhotos = existsSync(join(dist, 'photos'))
const headers = Object.fromEntries(
  readFileSync(join(dist, '_headers'), 'utf8')
    .split('\n\n')[0]!
    .split('\n')
    .slice(1)
    .map((line) => line.trim().split(/:\s(.*)/).slice(0, 2) as [string, string])
    .map(([name, value]) => [name, value.replace('; upgrade-insecure-requests', '')]),
)
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
}

const server = createServer((request, response) => {
  let file = join(dist, new URL(request.url!, 'http://localhost').pathname)
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  const found = existsSync(file)
  if (!found) file = join(dist, '404.html')
  response.writeHead(found ? 200 : 404, { ...headers, 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(response)
})
let browser: Browser
let origin: string

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  browser = await (process.env.BROWSER === 'webkit' ? webkit : chromium).launch()
})
after(async () => {
  await browser.close()
  server.close()
})

interface Options {
  size?: [width: number, height: number]
  reducedMotion?: 'reduce' | 'no-preference'
}

async function visit(path: string, steps: (page: Page) => Promise<void>, { size = [1440, 900], reducedMotion = 'reduce' }: Options = {}) {
  const page = await browser.newPage({ baseURL: origin, viewport: { width: size[0], height: size[1] }, reducedMotion })
  page.setDefaultTimeout(8000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    if (!havePhotos && message.location().url.includes('/photos/')) return
    errors.push(message.text())
  })
  try {
    await page.goto(path)
    await steps(page)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

const filmName = (page: Page) => page.locator('.about h3').textContent()
const center = async (page: Page, selector: string) => {
  await page.locator(selector).scrollIntoViewIfNeeded()
  const box = (await page.locator(selector).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, radius: box.width / 2 }
}

const SIZES: [number, number][] = [[320, 640], [375, 667], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1920, 1080]]
const PAGES = ['/', '/tr/', '/de/', '/fr/', '/es/', '/it/', '/ja/', '/ko/', '/zh-hans/', '/pt/', '/recipes/', '/film/compare/', '/film/', '/film/portrait-neutral-standard/', '/alternatives/', '/alternatives/vsco/', '/alternatives/halide/', '/alternatives/lightroom-mobile/', '/alternatives/apple-camera/', '/alternatives/mood-camera/', '/alternatives/dazz-cam/', '/faq/', '/support/', '/privacy/']

test('no page scrolls sideways, clips its headings or covers the hero text', { concurrency: 4 }, async (t) => {
  await Promise.all(
    PAGES.map((path) =>
      t.test(path, () =>
        visit(path, async (page) => {
          for (const [width, height] of SIZES) {
            await page.setViewportSize({ width, height })
            const wide = await page.evaluate(() => [
              ...(document.documentElement.scrollWidth > innerWidth ? ['page'] : []),
              ...[...document.querySelectorAll<HTMLElement>('h1, h2, h3, p, .button, .label, .bar, dd, dt')]
                .filter((element) => {
                  const box = element.getBoundingClientRect()
                  return box.width > 0 && (box.right > innerWidth + 1 || box.left < -1 || element.scrollWidth > element.clientWidth + 2)
                })
                .map((element) => `${element.tagName}.${element.className}: ${element.textContent.trim().slice(0, 50)}`),
            ])
            assert.deepEqual(wide, [], `${width}×${height}`)
            const covered = await page.evaluate(() => {
              const pitch = document.querySelector('.pitch')
              if (!pitch) return []
              const box = pitch.getBoundingClientRect()
              const overlaps = (other: DOMRect) =>
                box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom
              return ['.bar', '.phone', '.deck'].filter((part) => overlaps(document.querySelector(part)!.getBoundingClientRect()))
            })
            const marker = await page.evaluate(() => {
              const index = document.querySelector('.index')
              if (!index) return true
              scrollTo({ top: 0, behavior: 'instant' })
              const box = index.getBoundingClientRect()
              const y = box.top + 3
              return y > innerHeight || document.elementFromPoint(box.left + box.width / 2, y) === index
            })
            assert.ok(marker, `the dial marker is covered at ${width}×${height}`)
            assert.deepEqual(covered, [], `hero text is covered at ${width}×${height}`)
            const offset = await page.evaluate(() => {
              const phone = document.querySelector('.phone')?.getBoundingClientRect()
              const dial = document.querySelector('.dial')?.getBoundingClientRect()
              const index = document.querySelector('.index')?.getBoundingClientRect()
              if (!phone || !dial || !index) return null
              const p = phone.left + phone.width / 2
              return { dial: Math.abs(p - (dial.left + dial.width / 2)), index: Math.abs(p - (index.left + index.width / 2)) }
            })
            if (offset) {
              assert.ok(offset.dial <= 1, `dial misaligned from phone by ${offset.dial}px at ${width}×${height}`)
              assert.ok(offset.index <= 1, `index misaligned from phone by ${offset.index}px at ${width}×${height}`)
            }
          }
        }),
      ),
    ),
  )
})

test('the dial, its arrows and the labels choose a film', () =>
  visit('/', async (page) => {
    assert.equal(await filmName(page), 'Calm Chrome')
    await page.getByRole('button', { name: 'Next film' }).click()
    assert.equal(await filmName(page), 'Ash Charcoal')
    await page.getByRole('button', { name: 'Previous film' }).click()
    const dial = page.locator('.dial')
    await dial.press('End')
    assert.equal(await dial.getAttribute('aria-valuetext'), 'Sepia Warm')
    await dial.press('ArrowRight')
    assert.equal(await filmName(page), 'Standard')
    await page.getByRole('radio', { name: /Vivid Valley/ }).click()
    assert.equal(await filmName(page), 'Vivid Valley')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.evaluate(() => document.activeElement!.getAttribute('aria-checked')), 'true')
    assert.equal(await filmName(page), 'Airy Soft')
    assert.equal(await page.locator('#film-link').getAttribute('href'), '/film/airy-soft/')
    assert.equal(await page.locator('#film-link').textContent(), 'More about Airy Soft')
    assert.match((await page.locator('#after').getAttribute('src'))!, /airy-soft/)
  }))

test('the viewfinder shows the photo of the chosen film', { skip: !havePhotos }, () =>
  visit('/', async (page) => {
    const photo = () =>
      page.evaluate(() => {
        const layers = [...document.querySelectorAll<HTMLImageElement>('.finder img')]
        return layers
          .filter((layer) => getComputedStyle(layer).opacity === '1')
          .toSorted((a, b) => Number(getComputedStyle(b).zIndex) - Number(getComputedStyle(a).zIndex))[0]!.src
      })
    await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>('.finder img')].every((layer) => layer.src))
    assert.match(await photo(), /calm-chrome/)
    assert.equal(await page.locator('.finder img').evaluateAll((all) => all.filter((l) => getComputedStyle(l).opacity === '1').length), 1)
    await page.getByRole('button', { name: 'Next film' }).click()
    assert.match(await photo(), /ash-charcoal/)
  }))

test('turning the dial by hand passes every film on the way, and a tap picks a code', () =>
  visit('/', async (page) => {
    await page.evaluate(() => {
      const seen: string[] = []
      Object.assign(window, { seen })
      const name = document.querySelector('.about h3')!
      new MutationObserver(() => seen.push(name.textContent)).observe(name, { childList: true })
    })
    const { x, y, radius } = await center(page, '.dial')
    const at = (degrees: number) => [x + radius * 0.85 * Math.cos((degrees * Math.PI) / 180), y + radius * 0.85 * Math.sin((degrees * Math.PI) / 180)] as const
    await page.mouse.move(...at(-60))
    await page.mouse.down()
    for (let degrees = -60; degrees >= -120; degrees -= 5) await page.mouse.move(...at(degrees))
    await page.mouse.up()
    await page.waitForFunction(() => document.querySelector('.about h3')!.textContent === 'Color Negative')
    assert.deepEqual(await page.evaluate(() => (window as unknown as { seen: string[] }).seen), ['Ash Charcoal', 'Color Negative'])
    await page.waitForTimeout(300)
    await page.mouse.click(...at(-60))
    assert.equal(await filmName(page), 'Nouveau Negative')
  }))

test('a finger turns the dial', { skip: process.env.BROWSER === 'webkit' && 'needs the Chromium protocol' }, async () => {
  const context = await browser.newContext({ baseURL: origin, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')
  const protocol = await context.newCDPSession(page)
  const swipe = async (selector: string) => {
    const { x, y, radius } = await center(page, selector)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', degrees?: number) => {
      const angle = ((degrees ?? 0) * Math.PI) / 180
      const touchPoints = degrees === undefined ? [] : [{ x: x + radius * 0.85 * Math.cos(angle), y: y + radius * 0.85 * Math.sin(angle) }]
      return protocol.send('Input.dispatchTouchEvent', { type, touchPoints })
    }
    await touch('touchStart', -70)
    for (let degrees = -72; degrees >= -110; degrees -= 2) await touch('touchMove', degrees)
    await touch('touchEnd')
  }
  await swipe('.dial')
  await page.waitForFunction(() => document.querySelector('.dial')!.ariaValueText === 'Ash Charcoal')
  await context.close()
})

test('without scripts, the shutter leaves the Darkroom photos visible', async () => {
  const context = await browser.newContext({ baseURL: origin, javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  assert.equal(await page.locator('.gate').isVisible(), false)
  await context.close()
})

test('the comparison follows its slider', () =>
  visit('/', async (page) => {
    const slider = page.getByRole('slider', { name: 'Compare Standard with Calm Chrome' })
    await slider.press('End')
    assert.equal(await page.locator('.proof').evaluate((proof) => proof.style.getPropertyValue('--split')), '100%')
  }))

test('the controls layout switches between Manual and Simple', () =>
  visit('/', async (page) => {
    assert.equal(await page.locator('.camera .manual').isVisible(), true)
    assert.equal(await page.locator('.camera .simple').isVisible(), false)
    await page.getByRole('radio', { name: 'Simple' }).check()
    assert.equal(await page.locator('.camera .manual').isVisible(), false)
    assert.equal(await page.locator('.camera .simple').isVisible(), true)
  }))

test('the shutter opens as Darkroom scrolls in, and its link lands on the open strip', () =>
  visit('/#darkroom', async (page) => {
    await page.waitForFunction(() => document.querySelector<HTMLElement>('.gate')!.hidden)
    await page.evaluate(() => {
      scrollTo({ top: document.querySelector<HTMLElement>('.darkroom')!.offsetTop - innerHeight / 2, behavior: 'instant' })
    })
    await page.waitForFunction(() => !document.querySelector<HTMLElement>('.gate')!.hidden)
  }, { reducedMotion: 'no-preference' }))

test('scrolling moves the comparison and the ring until the visitor takes hold', () =>
  visit('/', async (page) => {
    const split = () => page.locator('.proof input').inputValue()
    const to = (selector: string, offset: number) =>
      page.evaluate(([s, o]) => scrollTo({ top: document.querySelector<HTMLElement>(s as string)!.offsetTop + (o as number), behavior: 'instant' }), [selector, offset])
    await to('.films', -350)
    await page.waitForFunction(() => Number(document.querySelector<HTMLInputElement>('.proof input')!.value) > 60)
    await to('.films', 300)
    await page.waitForFunction(() => Number(document.querySelector<HTMLInputElement>('.proof input')!.value) < 60)
    await page.locator('.proof input').press('End')
    await to('.films', 0)
    await page.waitForTimeout(300)
    assert.equal(await split(), '100')
    await to('.controls', 500)
    await page.waitForFunction(() => document.querySelector('.ev')!.textContent!.startsWith('+'))
  }, { reducedMotion: 'no-preference' }))

test('the address follows the slide on screen', () =>
  visit('/', async (page) => {
    const show = (selector: string) => page.evaluate((s) => document.querySelector(s)!.scrollIntoView({ behavior: 'instant' }), selector)
    const length = await page.evaluate(() => history.length)
    await show('#filmroll')
    await page.waitForFunction(() => location.hash === '#filmroll')
    await show('#tiers')
    await page.waitForFunction(() => location.hash === '#tiers')
    await show('#start')
    await page.waitForFunction(() => location.hash === '')
    assert.equal(await page.evaluate(() => history.length), length)
  }, { reducedMotion: 'no-preference' }))

test('wheeling down reaches the last slide without getting stuck', async () => {
  for (const size of [[1440, 900], [1280, 720], [390, 844]] as const)
    await visit('/', async (page) => {
      for (const step of [120, size[1] * 0.8]) {
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        const end = await page.evaluate(() => document.querySelector<HTMLElement>('.end-frame')!.offsetTop)
        let still = 0
        for (let last = -1; still < 3; ) {
          await page.mouse.wheel(0, step)
          await page.waitForTimeout(step < 200 ? 250 : 900)
          const now = await page.evaluate(() => scrollY)
          still = now === last ? still + 1 : 0
          last = now
          if (now >= end) break
        }
        assert.ok((await page.evaluate(() => scrollY)) >= end, `stuck at ${size.join('×')}, ${step}px steps`)
      }
    }, { size: [...size], reducedMotion: 'no-preference' })
})

test('a scroll that stops short of a slide finishes onward, never backward', () =>
  visit('/', async (page) => {
    const top = await page.evaluate(() => document.querySelector<HTMLElement>('.recipe')!.offsetTop)
    const to = (y: number) => page.evaluate((target) => scrollTo({ top: target, behavior: 'instant' }), y)
    await to(top - 150)
    await page.waitForFunction((target) => Math.abs(scrollY - target) < 2, top)
    await to(top + 120)
    await page.waitForTimeout(700)
    assert.equal(await page.evaluate(() => scrollY), top + 120)
  }, { reducedMotion: 'no-preference' }))

test('reduced motion leaves the page still', () =>
  visit('/', async (page) => {
    await page.evaluate(() => scrollTo({ top: 2000, behavior: 'instant' }))
    await page.waitForTimeout(300)
    assert.equal(await page.locator('.proof input').inputValue(), '50')
    assert.equal(await page.locator('.rail').isVisible(), false)
  }))

test('the opening turn lands on Calm Chrome', { skip: !havePhotos }, () =>
  visit('/', async (page) => {
    await page.waitForFunction(() => document.querySelector('.dial')!.ariaValueText === 'Standard')
    await page.waitForFunction(() => document.querySelector('.dial')!.ariaValueText === 'Calm Chrome')
  }, { reducedMotion: 'no-preference' }))

test('the phone menu opens, closes after a choice, and reaches other pages', () =>
  visit('/', async (page) => {
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('link', { name: 'Controls', exact: true }).click()
    await page.waitForFunction(() => location.hash === '#prohud' && !document.querySelector('#menu')!.matches(':popover-open'))
    await page.goto('/film/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.locator('#menu').getByRole('link', { name: 'FAQ' }).click()
    await page.waitForURL('**/faq/')
  }, { size: [390, 844] }))

test('question search filters the list', () =>
  visit('/faq/', async (page) => {
    const total = await page.locator('details').count()
    const search = page.getByRole('searchbox')
    await search.fill('iPad')
    const shown = await page.locator('details:visible').count()
    assert.ok(shown > 0 && shown < total)
    await search.fill('zzzz')
    assert.ok(await page.getByText('No matches').isVisible())
  }))

test('photos load', { skip: !havePhotos }, () =>
  visit('/', async (page) => {
    await page.evaluate(() => document.querySelectorAll('img').forEach((image) => (image.loading = 'eager')))
    const broken = await page.evaluate(async () => {
      const results = await Promise.all([...document.images].map((image) => image.decode().then(() => '', () => image.src)))
      return results.filter(Boolean)
    })
    assert.deepEqual(broken, [])
  }))

test('recipe links land on their row and film selection updates one side', async () => {
  await visit('/recipes/#r4', async (page) => {
    await page.waitForSelector('#r4')
    assert.match(await page.locator('#r4').innerText(), /Pastel 400H/)
  })
  await visit('/film/compare/', async (page) => {
    const sides = page.locator('[data-comparison]')
    const rightImage = await sides.last().locator('img').getAttribute('src')
    await sides.first().locator('select').selectOption('ash-charcoal')
    assert.equal(await sides.first().locator('img').getAttribute('src'), '/photos/film/ash-charcoal.webp')
    assert.equal(await sides.first().locator('a').getAttribute('href'), '/film/ash-charcoal/')
    assert.equal(await sides.last().locator('img').getAttribute('src'), rightImage)
  })
})
