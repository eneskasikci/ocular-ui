const one = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!
const all = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)]
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const arrow = ({ key }: KeyboardEvent) =>
  key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0
const fill = (tpl: string, vals: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (s, k: string) => vals[k] ?? s)
const setText = (sel: string, text: string) => all(sel).forEach((el) => (el.textContent = text))

// Close popover menu after clicking an in-page link.
const menu = one('#menu')
menu.addEventListener('click', ({ target }) => {
  if (target instanceof Element && target.closest('a') && menu.matches(':popover-open')) menu.hidePopover()
})

// Film dial, 12-layer viewfinder crossfade, rotary drag, and opening turn.
const dial = one('.dial')
const dialSvg = one<SVGElement>('svg', dial)
const codes = all<SVGElement>('text', dialSvg)
const finder = one('.finder')
const before = one<HTMLImageElement>('#before')
const after = one<HTMLImageElement>('#after')
const proof = one('.proof')
const split = one<HTMLInputElement>('input', proof)
const link = one<HTMLAnchorElement>('#film-link')
const labels = all('.label')
const loaded = one('.loaded')
const films = labels.map((el) => ({
  code: one('b', el).textContent,
  name: one('span', el).textContent,
  line: el.dataset.line!,
  photo: el.dataset.photo!,
  page: el.dataset.page!,
  colors: el.style.cssText,
}))
const COUNT = films.length
const STEP = 360 / COUNT
const OPENING = labels.findIndex((el) => el.ariaChecked === 'true')
const wrap = (i: number) => ((i % COUNT) + COUNT) % COUNT
const travel = (from: number, to: number, p: number) => (p === 1 ? to : from + (to - from) * p)

let position = OPENING
let goal = OPENING
let shown = OPENING
let frame = 0
let finger = OPENING
let heldDial = false

const layers = films.map((_, i) => (i === OPENING ? one<HTMLImageElement>('img', finder) : new Image()))
finder.replaceChildren(...layers)
const loadPhotos = () => layers.forEach((layer, i) => layer.src || (layer.src = films[i]!.photo))

function show(index: number) {
  if (index === shown) return
  shown = index
  const film = films[index]!
  const base = films[index === 0 ? OPENING : 0]!
  setText('[data-film-name]', film.name)
  setText('[data-film-line]', film.line)
  setText('[data-film-code]', film.code)
  loaded.style.cssText = film.colors
  after.src = film.photo
  before.src = base.photo
  setText('#after-name', film.name)
  setText('#before-name', base.name)
  split.ariaLabel = fill(split.dataset.label!, { before: base.name, after: film.name })
  link.textContent = fill(link.dataset.label!, { name: film.name })
  link.href = film.page
  dial.ariaValueNow = String(index + 1)
  dial.ariaValueText = film.name
  codes.forEach((c, i) => c.classList.toggle('on', i === index))
  labels.forEach((l, i) => {
    l.ariaChecked = String(i === index)
    l.tabIndex = i === index ? 0 : -1
  })
}

const turnDial = () => (dialSvg.style.transform = `rotate(${-position * STEP}deg)`)

function draw() {
  turnDial()
  const lower = Math.floor(position)
  const mix = position - lower
  layers.forEach((layer, i) => {
    const under = i === wrap(lower)
    const over = mix > 0 && i === wrap(lower + 1)
    layer.style.opacity = String(under ? 1 : over ? mix : 0)
    layer.style.zIndex = over ? '2' : under ? '1' : '0'
  })
  show(wrap(Math.round(position)))
}

function animate(duration: number, step: (p: number) => void) {
  cancelAnimationFrame(frame)
  if (reducedMotion.matches) return step(1)
  const start = performance.now()
  const tick = (now: number) => {
    const t = clamp((now - start) / duration, 0, 1)
    step(1 - (1 - t) ** 4)
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function choose(target: number) {
  loadPhotos()
  goal = target
  show(wrap(target))
  const from = position
  const next = layers[wrap(target)]!
  const visible = layers
    .filter((l) => l !== next && Number(l.style.opacity) > 0)
    .toSorted((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex))
  visible.forEach((l, i) => (l.style.zIndex = String(i + 1)))
  const start = visible.length ? 0 : 1
  next.style.zIndex = String(visible.length + 1)
  next.style.opacity = String(start)
  animate(280, (p) => {
    position = travel(from, target, p)
    if (p === 1) return draw()
    turnDial()
    next.style.opacity = String(Math.max(start, p))
  })
}

const turnTo = (i: number) => {
  const d = wrap(i - goal)
  return goal + (d > COUNT / 2 ? d - COUNT : d)
}
const chooseIndex = (i: number) => choose(turnTo(i))
const chooseNeighbour = (step: number) => choose(turnTo(shown) + step)

function follow() {
  cancelAnimationFrame(frame)
  let last = performance.now()
  const tick = (now: number) => {
    const dt = clamp(now - last, 0, 34)
    const dist = finger - position
    const limit = dt / 70
    last = now
    position += clamp(heldDial ? dist : dist * (1 - Math.exp(-dt / 45)), -limit, limit)
    if (!heldDial && Math.abs(finger - position) < 0.004) {
      position = finger
      return draw()
    }
    draw()
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

let lastAngle: number | undefined
let moved = 0
let turning = false
const polar = ({ clientX, clientY }: PointerEvent) => {
  const box = dial.getBoundingClientRect()
  const x = clientX - box.x - box.width / 2
  const y = clientY - box.y - box.height / 2
  return { angle: (Math.atan2(y, x) * 180) / Math.PI, radius: Math.hypot(x, y) / (box.width / 2) }
}

dial.addEventListener('pointerdown', (e) => {
  if (e.button || lastAngle !== undefined) return
  dial.setPointerCapture(e.pointerId)
  lastAngle = polar(e).angle
  moved = 0
  turning = false
  loadPhotos()
})
dial.addEventListener('pointermove', (e) => {
  if (lastAngle === undefined || !dial.hasPointerCapture(e.pointerId)) return
  const { angle, radius } = polar(e)
  let deg = angle - lastAngle
  if (deg > 180) deg -= 360
  if (deg < -180) deg += 360
  lastAngle = angle
  moved += deg
  if (!turning && Math.abs(moved) * radius <= 2) return
  const step = turning ? deg : moved
  turning = true
  if (!heldDial) {
    heldDial = true
    position = finger = goal
    follow()
  }
  finger -= (step * Math.min(1, radius / 0.7)) / STEP
})
const endPointer = (e: PointerEvent) => {
  if (lastAngle === undefined) return
  lastAngle = undefined
  if (heldDial) {
    heldDial = false
    goal = finger = Math.round(finger)
  } else if (!turning && e.type !== 'pointercancel') {
    const tap = polar(e)
    if (tap.radius > 0.5) {
      const fromTop = tap.angle + 90
      choose(Math.round(position + (fromTop > 180 ? fromTop - 360 : fromTop) / STEP))
    }
  }
}
dial.addEventListener('pointerup', endPointer)
dial.addEventListener('pointercancel', endPointer)

dial.addEventListener('keydown', (e) => {
  const step = arrow(e)
  if (step) chooseNeighbour(step)
  else if (e.key === 'Home') chooseIndex(0)
  else if (e.key === 'End') chooseIndex(COUNT - 1)
  else return
  e.preventDefault()
})
one('.step.previous').addEventListener('click', () => chooseNeighbour(-1))
one('.step.next').addEventListener('click', () => chooseNeighbour(1))
labels.forEach((label, i) => {
  label.addEventListener('click', () => chooseIndex(i))
  label.addEventListener('keydown', (e) => {
    const step = arrow(e)
    if (!step) return
    e.preventDefault()
    const next = wrap(i + step)
    chooseIndex(next)
    labels[next]!.focus()
  })
})
split.addEventListener('input', () => proof.style.setProperty('--split', `${split.value}%`))
draw()

const untouched = () => frame === 0 && goal === OPENING && !heldDial
addEventListener('load', async () => {
  loadPhotos()
  if (reducedMotion.matches || scrollY > 0 || location.hash) return
  const start = OPENING - 1
  const ready = await layers[wrap(start)]!.decode().then(() => true, () => false)
  if (!ready || !untouched()) return
  position = start
  draw()
  setTimeout(() => {
    if (!untouched()) return
    animate(900, (p) => {
      position = travel(start, OPENING, p)
      draw()
    })
  }, 500)
})

// Scroll choreography, exposure ring, shutter gate, auto-wipe, onward snap, and hash sync.
const FRAMES = 36
const root = document.documentElement
const hero = one('.hero')
const slides = all('main > section')
const sections = slides.slice(1)
const counter = one('.rail b')
const wipes = all('.wipe')
const ring = one('.ring')
const ringArt = one('.turn', ring)
const livePhoto = one('.live')
const evReadout = one('.ev')
const room = one('.darkroom')
const gate = one('.gate', room)
const blades = all('.blade', gate)
const smooth = (t: number) => t * t * (3 - 2 * t)
const passage = ({ top, height }: DOMRect) => clamp((innerHeight - top) / (innerHeight + height), 0, 1)

const heldWipes = new Set<Element>()
for (const el of wipes)
  for (const type of ['pointerdown', 'keydown']) el.addEventListener(type, () => heldWipes.add(el))

let queued = false
function update() {
  queued = false
  if (reducedMotion.matches) return
  root.classList.add('winding')
  root.style.setProperty('--out', clamp(-hero.getBoundingClientRect().top / hero.offsetHeight, 0, 1).toFixed(3))
  const distance = root.scrollHeight - innerHeight
  root.style.setProperty('--roll', `${Math.round(-scrollY / 2)}px`)
  counter.textContent = String(Math.round((distance > 0 ? clamp(scrollY / distance, 0, 1) : 0) * FRAMES)).padStart(2, '0')

  for (const section of sections) {
    const box = section.getBoundingClientRect()
    section.style.setProperty('--in', clamp((innerHeight - box.top) / (innerHeight * 0.65), 0, 1).toFixed(3))
    section.style.setProperty('--leave', clamp((innerHeight - box.bottom) / (innerHeight * 0.8), 0, 1).toFixed(3))
  }
  for (const el of wipes) {
    if (heldWipes.has(el)) continue
    const box = el.getBoundingClientRect()
    if (box.bottom < 0 || box.top > innerHeight) continue
    const val = Math.round(clamp(90 - (passage(box) - 0.25) * 160, 8, 92))
    el.querySelector('input')!.value = String(val)
    el.style.setProperty('--split', `${val}%`)
  }
  const ringBox = ring.getBoundingClientRect()
  if (ringBox.bottom > 0 && ringBox.top < innerHeight) {
    const ev = clamp((0.5 - (ringBox.top + ringBox.height / 2) / innerHeight) * 4, -1.5, 1.5)
    const stops = Math.round(ev * 10) / 10 || 0
    ringArt.style.transform = `rotate(${-ev * 35}deg)`
    livePhoto.style.filter = `brightness(${2 ** (ev * 0.55)})`
    evReadout.textContent = `${stops > 0 ? '+' : stops < 0 ? '−' : '±'}${Math.abs(stops).toFixed(1)}`
  }
  const roomBox = room.getBoundingClientRect()
  if (roomBox.top <= innerHeight && roomBox.bottom >= 0) {
    const closed = smooth(clamp((roomBox.top - 70) / (innerHeight * 0.7), 0, 1))
    gate.hidden = closed === 0
    blades.forEach((blade, i) => {
      blade.style.transform = `rotate(${i * 45 + closed * 38}deg) translateY(${65 * (1 - closed) - 0.15}vmax) skewY(-0.15deg)`
    })
  }
}

const queue = () => {
  if (queued) return
  queued = true
  requestAnimationFrame(update)
}
const syncHash = () => {
  const id = slides.findLast((s) => s.getBoundingClientRect().top <= innerHeight / 2)?.id || ''
  const hash = id && id !== 'start' ? `#${id}` : ''
  if (hash !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + hash)
}

let lastY = scrollY
let onward = 0
let rest: ReturnType<typeof setTimeout>
let touching = false
function settle() {
  if (reducedMotion.matches || touching) return
  const gap = slides.map((s) => s.offsetTop - scrollY).find((d) => d * onward > 2 && Math.abs(d) < innerHeight * 0.3)
  if (gap !== undefined) scrollBy({ top: gap, behavior: 'smooth' })
}
function onScroll() {
  onward = Math.sign(scrollY - lastY) || onward
  lastY = scrollY
  clearTimeout(rest)
  rest = setTimeout(settle, 180)
}

addEventListener('touchstart', () => (touching = true), { passive: true })
for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => ((touching = false), onScroll()), { passive: true })
addEventListener('scroll', onScroll, { passive: true })
addEventListener('scroll', queue, { passive: true })
addEventListener('scrollend', syncHash)
if (!('onscrollend' in window)) addEventListener('scroll', syncHash, { passive: true })
addEventListener('resize', queue)
update()
