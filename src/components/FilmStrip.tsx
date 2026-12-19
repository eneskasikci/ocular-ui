import type { CSSProperties, ReactNode } from 'react'
import { memo, useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { LazyMotion, MotionConfig, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { CANISTER_SETTLE_AT, cn, FRAME_CENTERS, SCENES } from '../config'
import { OCULAR_FILM_STOCKS } from '../generated/ocularSpec'
import { I18nProvider, useI18n, type Locale } from '../i18n'
import { CornerBrackets, Footer, GetItButton, Header, LanguageBanner, MeniscusMark } from './Chrome'
import { HeroSlideshow } from './HeroSlideshow'

const loadMotionFeatures = () => import('motion/react').then((mod) => mod.domAnimation)
const desktopMql = typeof window !== 'undefined' ? window.matchMedia('(min-width: 1100px) and (min-height: 850px)') : null
const subscribeDesktop = (cb: () => void) => { desktopMql?.addEventListener('change', cb); return () => desktopMql?.removeEventListener('change', cb) }
const getDesktopSnapshot = () => desktopMql?.matches ?? false

const PROOF_ACCENT = { std: '#24A876', cn: '#E8832A', vv: '#3B9B7B', ac: '#D8D5CE', nn: '#C86D3B' } as const
type ProofStockId = keyof typeof PROOF_ACCENT
const STOCK_BY_ID = Object.fromEntries(OCULAR_FILM_STOCKS.map((s) => [s.id, s]))
const PROOF_STOCKS = (Object.keys(PROOF_ACCENT) as ProofStockId[]).map((id) => ({ ...STOCK_BY_ID[id], id, accent: PROOF_ACCENT[id], src: `/photos/stock-proof-${id}.webp` }))
const CANISTER_STAGE_VARS = { '--canister-w': 'min(66vw, 68svh, 720px)', '--strip-w': 'min(86vw, 880px)' } as CSSProperties
const PHONE_FRAME = 'mx-auto w-full max-w-[126px] aspect-[1320/2868] rounded-[16px] border bg-obsidian'
const SECTION_CLS = 'min-h-[100svh] max-w-[1100px] mx-auto px-[var(--gutter)] py-20 flex flex-col items-center justify-center border-t border-hair/40 snap-start snap-always'
const PAGE_IDS = [...SCENES.map((s) => s.id), 'tiers', 'download'] as const
const PAGE_INDEX = new Map<string, number>(PAGE_IDS.map((id, i) => [id, i]))
const syncHash = (idx: number) => {
  const hash = idx === 0 ? '' : `#${PAGE_IDS[idx]}`
  if (window.location.hash !== hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
}
const TIER_LIST_CLS = 'list-none m-0 p-0 [&_li]:flex [&_li]:items-baseline [&_li]:justify-between [&_li]:gap-4 [&_li]:py-2.5 [&_li]:border-t [&_li]:border-hair [&_li]:text-[0.92rem] [&_span]:text-ink-muted [&_b]:font-mono [&_b]:font-bold [&_b]:text-[0.78rem] [&_b]:leading-[1.2] [&_b]:tracking-[0.04em] [&_b]:text-right'
const SPROCKET_TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Crect x='7' y='9' width='14' height='10' rx='2' fill='%23050608' stroke='rgba(243,241,236,0.22)' stroke-width='1'/%3E%3Cline x1='8' y1='20' x2='20' y2='20' stroke='rgba(243,241,236,0.14)' stroke-width='1'/%3E%3C/svg%3E")`

const StockProofSwitcher = memo(function StockProofSwitcher({ reducedMotion }: { reducedMotion: boolean }) {
  const { t } = useI18n(), [selected, setSelected] = useState<ProofStockId>('std'), btnRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const activeStock = PROOF_STOCKS.find((s) => s.id === selected) ?? PROOF_STOCKS[0]
  const onKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = PROOF_STOCKS[(index + (e.key === 'ArrowRight' ? 1 : -1) + PROOF_STOCKS.length) % PROOF_STOCKS.length]
    setSelected(next.id)
    btnRefs.current[next.id]?.focus()
  }, [])
  return (
    <section className="flex flex-col gap-2.5 w-full" aria-label={t('film.stocksRegion')}>
      <div className="relative aspect-[3/2] max-h-[260px] w-full overflow-hidden rounded-[4px] border border-hair bg-obsidian">
        {PROOF_STOCKS.map((stock, idx) => (
          <img key={stock.id} src={stock.src} width={1200} height={800} alt={t('film.altStockProof', { name: stock.name, code: stock.code })} loading={idx === 0 ? 'eager' : 'lazy'} decoding={idx === 0 ? 'sync' : 'async'} fetchPriority={idx === 0 ? 'high' : undefined}
            className={cn('absolute inset-0 w-full h-full object-cover select-none', !reducedMotion && 'transition-opacity duration-[220ms] ease-ocular', stock.id === selected ? 'opacity-100 z-1' : 'opacity-0 z-0 pointer-events-none')} aria-hidden={stock.id !== selected} />
        ))}
        <div className="pointer-events-none absolute top-3 left-3 z-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-[3px] bg-obsidian/86 border border-hair-strong font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-silver">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: activeStock.accent }} aria-hidden="true" />
          <span>{activeStock.code} · {activeStock.name}</span>
          <span className={activeStock.tier === 'pro' ? 'text-amber' : 'text-emerald-ink'}>{activeStock.tier === 'pro' ? 'PRO' : t('recipes.freeBadge')}</span>
        </div>
      </div>
      <fieldset className="border-0 p-0 m-0 flex flex-wrap gap-1.5">
        <legend className="sr-only">{t('a11y.filmLooks')}</legend>
        {PROOF_STOCKS.map((stock, index) => (
          <button key={stock.id} ref={(el) => { btnRefs.current[stock.id] = el }} type="button" aria-pressed={stock.id === selected} data-state={stock.id === selected ? 'on' : 'off'} onClick={() => setSelected(stock.id)} onKeyDown={(e) => onKeyDown(index, e)}
            className={cn('ocular-key inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 py-1.5 rounded-[4px] font-mono font-bold text-[11px] leading-none tracking-[0.08em] uppercase cursor-pointer', stock.id === selected ? 'text-amber' : 'text-silver/88')}>
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stock.accent }} aria-hidden="true" /><span>{stock.name}</span>
          </button>
        ))}
      </fieldset>
    </section>
  )
})

const SprocketRail = () => (
  <div className="relative w-7 xs:w-8 shrink-0 select-none bg-[linear-gradient(90deg,rgba(68,36,14,0.92)_0%,rgba(34,18,7,0.96)_52%,rgba(22,13,6,0.98)_100%)] border-x border-amber/15" aria-hidden="true">
    <div className="absolute inset-0 bg-repeat-y bg-top" style={{ backgroundImage: SPROCKET_TILE_BG, backgroundSize: '28px 28px' }} />
  </div>
)
const EdgeBar = ({ code, brand, active }: { code: string; brand: string; active: boolean }) => (
  <div className="relative flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-4 py-1.5 select-none min-w-0 bg-[linear-gradient(180deg,rgba(50,27,11,0.92)_0%,rgba(22,13,7,0.98)_100%)] border-y border-amber/15 font-mono font-bold text-[11px] leading-none tracking-[0.16em] uppercase tabular-nums" aria-hidden="true">
    <span className={cn('transition-colors duration-200', active ? 'text-amber' : 'text-silver/75')}>▸ {code}</span>
    <span className={cn('transition-colors duration-200', active ? 'text-amber/90' : 'text-silver/52')}>{brand}</span>
  </div>
)
function CalloutLeader({ point, elbow, label, align = 'right', active, reducedMotion }: { point: readonly [number, number]; elbow: readonly [number, number]; label: string; align?: 'left' | 'right'; active: boolean; reducedMotion: boolean }) {
  const [px, py, ex, ey] = [point[0], point[1], elbow[0], elbow[1]].map((n) => Math.round(n * 1000))
  const tipX = align === 'right' ? Math.min(980, ex + 90) : Math.max(20, ex - 90), shown = reducedMotion || active
  const fade = (delay = '') => (reducedMotion ? 'none' : `opacity 260ms cubic-bezier(0.22, 0.8, 0.24, 1)${delay}`)
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="w-full h-full overflow-visible">
        <m.path d={`M ${px} ${py} L ${ex} ${ey} L ${tipX} ${ey}`} fill="none" stroke="#E8832A" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0.2 }} animate={reducedMotion ? { pathLength: 1, opacity: 1 } : { pathLength: active ? 1 : 0, opacity: active ? 1 : 0.2 }} transition={reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }} />
      </svg>
      <span className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 rounded-full border-[1.5px] border-amber bg-amber/20" style={{ left: `${(point[0] * 100).toFixed(2)}%`, top: `${(point[1] * 100).toFixed(2)}%`, opacity: shown ? 1 : 0.35, transition: fade() }}><span className="w-2 h-2 rounded-full bg-amber shadow-[0_0_8px_rgba(232,131,42,0.8)]" /></span>
      <div className="absolute font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-amber whitespace-nowrap px-2 py-1 rounded-[3px] bg-obsidian/92 border border-amber/45 shadow-md"
        style={{ top: `${(elbow[1] * 100).toFixed(1)}%`, left: align === 'right' ? `${(Math.min(0.98, elbow[0] + 0.02) * 100).toFixed(1)}%` : undefined, right: align === 'left' ? `${((1 - Math.max(0.02, elbow[0] - 0.02)) * 100).toFixed(1)}%` : undefined, transform: 'translateY(-115%)', opacity: shown ? 1 : 0, transition: fade(' 120ms') }}>{label}</div>
    </div>
  )
}
const CaptureImg = ({ src, alt, width = 780, height = 1695 }: { src: string; alt: string; width?: number; height?: number }) => <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" className="w-full h-full object-cover block" />
const FilmFrame = memo(function FilmFrame({ id, code, brand, heading, lede, active, isLast = false, isDesktop, children }: { id: string; code: string; brand: string; heading: string; lede: string; active: boolean; isLast?: boolean; isDesktop: boolean; children: ReactNode }) {
  return (
    <article id={id} aria-labelledby={`h-${id}`} className={cn('relative flex items-stretch overflow-hidden border-x border-amber/22 bg-[linear-gradient(155deg,#1d1610_0%,#120e0a_52%,#0d0a08_100%)]', isDesktop ? 'w-full h-[min(58svh,560px)]' : 'w-full', isLast ? 'rounded-b-[6px]' : 'border-b border-amber/20')}>
      <SprocketRail />
      <div className="relative flex-1 flex flex-col justify-between min-w-0">
        <EdgeBar code={code} brand={brand} active={active} />
        <div className="relative flex-1 grid grid-cols-1 tablet:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] items-center gap-4 px-4 py-3.5 tablet:px-5 tablet:py-4 overflow-hidden min-w-0">
          <CornerBrackets className="w-3.5 h-3.5 border-silver/40 z-2" inset />
          <div className="flex flex-col gap-2 min-w-0"><h2 id={`h-${id}`} className="font-display font-bold text-[clamp(1.25rem,2.1vw,1.65rem)] leading-[1.04] tracking-(--display-tracking) text-silver">{heading}</h2><p className="text-[clamp(0.86rem,1.2vw,0.95rem)] leading-[1.42] text-ink-muted m-0 max-w-[34ch]">{lede}</p></div>
          <div className="relative min-w-0 overflow-visible">{children}</div>
        </div>
        <EdgeBar code={code} brand={active ? 'ACTIVE FRAME' : 'OCULAR 135'} active={active} />
      </div>
      <SprocketRail />
    </article>
  )
})

function TiersStage() {
  const { t, messages } = useI18n()
  const tiers = [
    { index: '01', name: 'Ocular', badge: t('recipes.freeBadge'), isPro: false, rows: messages['tiers.freeRows'], colCls: 'bg-obsidian', badgeCls: 'text-ink-subtle border-hair', valCls: '[&_b]:text-silver' },
    { index: '02', name: 'Ocular Pro', badge: 'PRO', isPro: true, rows: messages['tiers.proRows'], colCls: 'bg-[radial-gradient(120%_90%_at_100%_0%,rgba(122,28,46,0.34),rgba(8,9,11,0.96)_62%)]', badgeCls: 'text-amber border-amber/55 bg-amber/8', valCls: '[&_b]:text-emerald-ink' },
  ] as const
  return (
    <div className="w-full max-w-[960px] flex flex-col gap-5">
      <div><h2 id="h-tiers" className="font-display font-bold text-[clamp(1.75rem,4.2vw,2.85rem)] leading-[0.98] tracking-(--display-tracking) text-silver max-w-[22ch] [overflow-wrap:break-word]">{t('tiers.heading')}</h2><p className="text-[clamp(0.98rem,2vw,1.08rem)] leading-[1.5] text-ink-muted max-w-[40ch] mt-2.5 mb-0 tracking-[-0.01em]">{t('tiers.lede')}</p></div>
      <div className="film-strip px-2.5 xs:px-3 py-1.5 flex flex-col gap-1.5">
        <div className="grid grid-cols-2 px-1 font-mono font-bold text-[11px] leading-none tracking-[0.16em] text-amber" aria-hidden="true"><span>OCULAR 400</span><span className="text-right">135 · 36</span></div>
        <div className="film-sprockets" aria-hidden="true" />
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
          {tiers.map((tier) => (
            <article key={tier.name} className={cn('relative rounded-[10px] px-5 py-6 xs:px-7 xs:py-7', tier.colCls)}>
              <header className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-baseline gap-2.5"><span className={cn('font-mono font-bold text-[11px] tracking-[0.14em]', tier.isPro ? 'text-amber' : 'text-ink-subtle')}>{tier.index}</span><h3 className="font-display font-bold text-[1.35rem] leading-[1.05] tracking-(--display-tracking) text-silver">{tier.name}</h3></div>
                <span className={cn('inline-flex items-center min-h-[24px] px-2 rounded-full border font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase', tier.badgeCls)}>{tier.badge}</span>
              </header>
              <ul className={cn(TIER_LIST_CLS, tier.valCls)}>{tier.rows.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}</ul>
            </article>
          ))}
        </div>
        <div className="film-sprockets" aria-hidden="true" />
        <div className="grid grid-cols-2 px-1 font-mono font-bold text-[11px] leading-none tracking-[0.16em] text-amber" aria-hidden="true"><span>▸ 01</span><span>▸ 02</span></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="relative flex-1 basis-[240px] flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3 border-l-2 border-emerald bg-obsidian/72 backdrop-blur-sm text-ink text-[0.92rem] reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
          <span className="inline-flex items-center gap-2 font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-emerald-ink whitespace-nowrap"><span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" aria-hidden="true" /><b>{t('tiers.trialBadge')}</b></span>
          <span className="text-ink-muted">{t('tiers.trialCopy')}</span>
        </div>
        <GetItButton className="shrink-0 w-full xs:w-auto" />
      </div>
      <a className="self-start inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[0.78rem] font-bold tracking-[0.08em] uppercase text-silver/85 no-underline hover:text-amber" href="/support/#faq-heading"><span>{t('tiers.readFaq')}</span><span aria-hidden="true">→</span></a>
    </div>
  )
}

function PrivacyStage() {
  const { t, messages } = useI18n()
  return (
    <div className="privacy-stage relative z-1 flex flex-col items-center text-center gap-4 max-w-[680px] px-6 py-10 xs:px-14 xs:py-12">
      <svg className="pointer-events-none absolute inset-0 w-full h-full -z-1 overflow-visible opacity-90 reduced-transparency:opacity-35" viewBox="0 0 680 460" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs><radialGradient id="privacy-optical-well" cx="50%" cy="50%" r="52%"><stop offset="0%" stopColor="#08090B" stopOpacity="0.62" /><stop offset="68%" stopColor="#08090B" stopOpacity="0.28" /><stop offset="100%" stopColor="#08090B" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx="340" cy="230" rx="330" ry="220" fill="url(#privacy-optical-well)" />
        <path d="M 150 68 A 225 225 0 0 0 150 392 M 530 68 A 225 225 0 0 1 530 392" fill="none" stroke="rgba(243,241,236,0.16)" strokeWidth="1" strokeDasharray="2 7" />
        <circle cx="340" cy="230" r="184" fill="none" stroke="rgba(243,241,236,0.08)" strokeWidth="1" />
        <line x1="340" y1="24" x2="340" y2="38" stroke="#E8832A" strokeWidth="1.5" />
        <path d="M 340 422 V 436 M 48 230 H 68 M 612 230 H 632" stroke="rgba(243,241,236,0.3)" strokeWidth="1" />
      </svg>
      <CornerBrackets className="w-6 h-6 border-silver/55" />
      <h2 id="h-download" className="font-display font-bold text-[clamp(2rem,5.4vw,3.3rem)] leading-[0.96] tracking-(--display-tracking) text-silver max-w-[16ch] [overflow-wrap:break-word] [text-shadow:0_4px_28px_rgba(0,0,0,0.5)]">{t('privacy.heading')}</h2>
      <p className="text-[clamp(1rem,2.1vw,1.1rem)] leading-[1.5] text-ink-muted max-w-[38ch] m-0 tracking-[-0.01em]">{t('privacy.lede')}</p>
      <div className="relative w-full border-y border-silver/18 bg-obsidian/48 backdrop-blur-sm reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
        <ul className="relative z-1 py-3 px-4 flex flex-wrap justify-center gap-x-5 gap-y-2 list-none m-0 font-mono font-bold text-[0.72rem] leading-none tracking-[0.12em] uppercase text-silver/92" aria-label={t('a11y.privacyGuarantees')}>
          {messages['privacy.chips'].map((chip) => <li key={chip} className="inline-flex items-center gap-2 whitespace-nowrap"><span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" aria-hidden="true" /><span>{chip}</span></li>)}
        </ul>
      </div>
      <div className="mt-1.5 flex flex-col items-center gap-3"><GetItButton /><MeniscusMark className="w-6 h-6 opacity-80" /></div>
      <p className="m-0 font-mono font-medium text-[0.74rem] leading-[1.5] tracking-[0.08em] uppercase text-ink-subtle">{t('privacy.subline')}</p>
      <a className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[0.76rem] font-bold tracking-[0.08em] uppercase text-silver/85 no-underline hover:text-amber" href="/privacy/"><span>{t('privacy.readPolicy')}</span><span aria-hidden="true">→</span></a>
    </div>
  )
}

function HomePage() {
  const { t } = useI18n(), isDesktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, () => false)
  const reduce = Boolean(useReducedMotion()), interactive3d = isDesktop && !reduce
  const [activeFrame, setActiveFrame] = useState(0), progress = useMotionValue(0), stageRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 170, damping: 28, mass: 0.35 })
  const heroY = useTransform(smoothProgress, [0, 0.11], ['0%', '-100%']), heroOpacity = useTransform(smoothProgress, [0.05, 0.11], [1, 0])
  const canisterOpacity = useTransform(smoothProgress, [0.02, 0.08], [0, 1]), canisterScale = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], [1.5, 1.0]), canisterY = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], ['22vh', '0vh'])
  const stripY = useTransform(smoothProgress, [CANISTER_SETTLE_AT, ...FRAME_CENTERS.slice(1)], ['-100%', '-80%', '-60%', '-40%', '-20%', '0%'])

  useMotionValueEvent(smoothProgress, 'change', (v) => progress.set(v))

  const bindPageObserver = useCallback((mainEl: HTMLElement | null) => {
    if (!mainEl) return
    const target = window.location.hash.slice(1)
    const initIdx = PAGE_INDEX.get(target)
    if (initIdx !== undefined && (!interactive3d || initIdx >= FRAME_CENTERS.length)) {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    } else if (interactive3d && stageRef.current) {
      if (initIdx !== undefined && initIdx > 0 && initIdx < FRAME_CENTERS.length) {
        const s = stageRef.current
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + Math.max(1, s.offsetHeight - window.innerHeight) * FRAME_CENTERS[initIdx], behavior: 'instant' })
      }
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        const idx = PAGE_INDEX.get(el.dataset.page ?? el.id)
        if (idx !== undefined) { setActiveFrame(idx); syncHash(idx) }
      }
    }, { rootMargin: '-45% 0px -45% 0px' })
    const sel = interactive3d ? '[data-page], #tiers, #download' : PAGE_IDS.map((id) => `#${id}`).join(', ')
    mainEl.querySelectorAll<HTMLElement>(sel).forEach((node) => io.observe(node))
    return () => io.disconnect()
  }, [interactive3d])

  const onJumpFrame = useCallback((index: number) => {
    const idx = Math.max(0, Math.min(SCENES.length - 1, index))
    if (interactive3d && stageRef.current) {
      const s = stageRef.current
      window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + Math.max(1, s.offsetHeight - window.innerHeight) * FRAME_CENTERS[idx], behavior: 'instant' })
    } else document.getElementById(SCENES[idx].id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    setActiveFrame(idx)
    syncHash(idx)
  }, [interactive3d, reduce])
  const onExplore = useCallback(() => onJumpFrame(1), [onJumpFrame])

  const canisterVisual = (
    <div className={cn('relative z-30 -translate-x-[3.8%]', interactive3d ? 'w-[var(--canister-w)] -mt-[22px]' : 'w-[min(98vw,480px)]')}>
      <div className="pointer-events-none absolute -inset-x-6 -bottom-4 top-6 -z-1 bg-[radial-gradient(ellipse_62%_50%_at_52%_58%,rgba(0,0,0,0.72),transparent_72%)]" />
      <img src="/filmstrip/ocular-canister-head.webp" width={830} height={348} alt="" loading="eager" decoding="sync" fetchPriority="high" className="w-full h-auto block" />
    </div>
  )

  const cards = (
    <>
      <FilmFrame id="stocks" code="01A · STOCKS" brand="ON-DEVICE METAL" heading={t('film.stocksHeading')} lede={t('film.stocksLede')} active={activeFrame === 1} isLast={interactive3d} isDesktop={interactive3d}><StockProofSwitcher reducedMotion={reduce} /></FilmFrame>
      <FilmFrame id="filmroll" code="02A · FILM ROLL" brand="C1–C7 · R1–R3 · 12 STOCKS" heading={t('film.rollHeading')} lede={t('film.rollLede')} active={activeFrame === 2} isDesktop={interactive3d}>
        <div className="relative mx-auto w-[164px] tablet:w-[172px] aspect-[1320/2868] rounded-[22px] border border-silver/20 bg-obsidian overflow-visible shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
          <div className="w-full h-full rounded-[inherit] overflow-hidden"><CaptureImg src="/captures/02-film-roll-open.webp" alt={t('film.altFilmRoll')} /></div>
          <CalloutLeader point={[0.77, 0.725]} elbow={[0.62, 0.57]} label={t('film.calloutDefault')} align="left" active={!interactive3d || activeFrame === 2} reducedMotion={reduce} />
          <CalloutLeader point={[0.88, 0.675]} elbow={[0.68, 0.45]} label={t('film.calloutTune')} align="left" active={!interactive3d || activeFrame === 2} reducedMotion={reduce} />
        </div>
      </FilmFrame>
      <FilmFrame id="prohud" code="03A · PRO HUD" brand="FREE CALM · PRO RANGEFINDER" heading={t('film.hudHeading')} lede={t('film.hudLede')} active={activeFrame === 3} isDesktop={interactive3d}>
        <div className="grid grid-cols-2 gap-3 items-end">
          {([['/captures/01-viewfinder-free.webp', t('film.altHudFree'), t('film.hudFreeLabel'), 'border-hair-strong', 'text-emerald-ink'], ['/captures/01-viewfinder.webp', t('film.altHudPro'), t('film.hudProLabel'), 'border-amber/45 shadow-[0_12px_24px_rgba(0,0,0,0.58)]', 'text-amber']] as const).map(([src, alt, label, boxCls, textCls]) => (
            <figure key={src} className="m-0 flex flex-col items-center gap-1.5"><div className={cn(PHONE_FRAME, 'overflow-hidden', boxCls)}><CaptureImg src={src} alt={alt} /></div><figcaption className={cn('font-mono font-bold text-[11px] tracking-[0.08em] uppercase text-center', textCls)}>{label}</figcaption></figure>
          ))}
        </div>
      </FilmFrame>
      <FilmFrame id="darkroom" code="04A · DARKROOM" brand="BAYER RAW · PRORAW · RECIPE FRAME" heading={t('film.darkroomHeading')} lede={t('film.darkroomLede')} active={activeFrame === 4} isDesktop={interactive3d}>
        <div className="grid grid-cols-2 gap-3 items-center">
          <div className={cn(PHONE_FRAME, 'relative border-silver/20 overflow-visible z-10')}>
            <div className="w-full h-full rounded-[inherit] overflow-hidden"><CaptureImg src="/captures/05-darkroom-redevelop.webp" alt={t('film.altDarkroom')} /></div>
            <CalloutLeader point={[0.13, 0.92]} elbow={[0.06, 0.82]} label={t('film.calloutOrig')} active={!interactive3d || activeFrame === 4} reducedMotion={reduce} />
            <CalloutLeader point={[0.50, 0.745]} elbow={[0.06, 0.56]} label={t('film.calloutParamTune')} active={!interactive3d || activeFrame === 4} reducedMotion={reduce} />
          </div>
          <div className={cn(PHONE_FRAME, 'border-silver/20 overflow-hidden')}><CaptureImg src="/captures/06-darkroom-export.webp" alt={t('film.altExport')} /></div>
        </div>
      </FilmFrame>
      <FilmFrame id="privacy" code="05A · PRIVACY & PRO" brand="IPAD RAIL · ZERO ACCOUNTS" heading={t('film.privacyHeading')} lede={t('film.privacyLede')} active={activeFrame === 5} isLast={!interactive3d} isDesktop={interactive3d}>
        <div className="mx-auto w-full max-w-[235px] aspect-[2064/2752] max-h-[310px] rounded-[14px] border border-silver/20 bg-obsidian overflow-hidden shadow-[0_12px_24px_rgba(0,0,0,0.58)]"><CaptureImg src="/captures/ipad-trailing-rail.webp" width={1280} height={1707} alt={t('film.altIpad')} /></div>
      </FilmFrame>
    </>
  )

  return (
    <>
      <div className="fixed inset-0 -z-3 bg-obsidian [contain:strict]" aria-hidden="true" />
      <div className="fixed inset-0 -z-2 pointer-events-none bg-[radial-gradient(80%_60%_at_50%_15%,rgba(122,28,46,0.16),rgba(8,9,11,0)_68%)] reduced-transparency:hidden" aria-hidden="true" />
      <a className="fixed left-(--gutter) -top-[100px] focus:top-2 z-100 px-4 py-3 bg-silver text-obsidian rounded-lg font-bold" href="#main">{t('a11y.skipToContent')}</a>
      <Header active={activeFrame} progress={progress} onJumpFrame={onJumpFrame} />
      <main id="main" ref={bindPageObserver}>
        {interactive3d ? (
          <section ref={stageRef} className="relative h-[700svh]" aria-label={t('a11y.cameraFeatures')}>
            {FRAME_CENTERS.map((c, i) => (
              <div key={SCENES[i].id} data-page={SCENES[i].id} aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-[100svh] snap-start snap-always" style={{ top: `calc((100% - 100svh) * ${c})` }} />
            ))}
            <div className="sticky top-0 h-[100svh] overflow-hidden">
              <m.div style={{ y: heroY, opacity: heroOpacity, pointerEvents: activeFrame === 0 ? 'auto' : 'none' }} className={activeFrame >= 2 ? 'absolute inset-0 z-40 invisible pointer-events-none' : 'absolute inset-0 z-40 will-change-transform'}><HeroSlideshow paused={activeFrame > 0} onExplore={onExplore} /></m.div>
              <div style={CANISTER_STAGE_VARS} className="relative z-20 h-full pt-[calc(var(--header)+4px)] px-[var(--gutter)] flex flex-col items-center justify-start">
                <m.div style={{ opacity: canisterOpacity, scale: canisterScale, y: canisterY, transformOrigin: '50% 50%' }} className="relative z-30 flex flex-col items-center w-full pointer-events-none select-none will-change-transform" aria-hidden="true">{canisterVisual}</m.div>
                <div className="relative z-20 -mt-2 w-[var(--strip-w)] flex-1 overflow-hidden">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-7 z-30 bg-gradient-to-b from-black/92 via-black/48 to-transparent" />
                  <m.div style={{ y: stripY }} className="flex flex-col-reverse w-full will-change-transform shadow-[0_14px_28px_rgba(0,0,0,0.62)]">{cards}</m.div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
            <HeroSlideshow id="start" onExplore={onExplore} />
            <section className="relative w-full max-w-[960px] mx-auto px-[var(--gutter)] pt-8 pb-12 flex flex-col items-center overflow-x-clip" aria-label={t('a11y.cameraFeatures')}>
              <div className="relative z-30 flex flex-col items-center w-full pointer-events-none select-none" aria-hidden="true">{canisterVisual}</div>
              <div className="relative z-20 -mt-1.5 w-full flex flex-col gap-0"><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-5 z-30 bg-gradient-to-b from-black/90 via-black/45 to-transparent" />{cards}</div>
            </section>
          </>
        )}
        <section id="tiers" aria-labelledby="h-tiers" className={SECTION_CLS}><TiersStage /></section>
        <section id="download" aria-labelledby="h-download" className={SECTION_CLS}><PrivacyStage /></section>
      </main>
      <Footer /><LanguageBanner />
    </>
  )
}

export function App({ initialLocale }: { initialLocale?: Locale }) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <LazyMotion features={loadMotionFeatures} strict><MotionConfig reducedMotion="user"><HomePage /></MotionConfig></LazyMotion>
    </I18nProvider>
  )
}
