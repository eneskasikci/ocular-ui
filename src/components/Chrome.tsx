import { memo, useId, useRef, useState, type SVGProps } from 'react'
import { Check, ChevronDown, Globe, Menu, X } from 'lucide-react'
import { AnimatePresence, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { APP_STORE_URL, cn, EULA_URL, SCENES, SPRING_SHEET, SUPPORT_EMAIL } from '../config'
import { BANNER_DISMISSED_KEY, detectBrowserLocale, LOCALE_META, localePath, SUPPORTED_LOCALES, useI18n, type Locale } from '../i18n'

const CORNERS = ['top-0 left-0 border-t border-l', 'top-0 right-0 border-t border-r', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r'] as const
const TICKS = Array.from({ length: 15 }, (_, i) => {
  const rad = ((i + 1) * Math.PI) / 8, [s, c] = [Math.sin(rad), Math.cos(rad)]
  return [(16 + 14.4 * s).toFixed(2), (16 - 14.4 * c).toFixed(2), (16 + 11.52 * s).toFixed(2), (16 - 11.52 * c).toFixed(2)] as const
})

export function CornerBrackets({ className, inset = false }: { className: string; inset?: boolean }) {
  return (
    <div className={cn('pointer-events-none absolute', inset ? 'inset-2' : 'inset-0')} aria-hidden="true">
      {CORNERS.map((pos) => <span key={pos} className={cn('absolute', pos, className)} />)}
    </div>
  )
}

export function MeniscusMark({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" className={cn('block overflow-visible', className)} aria-hidden="true" focusable="false" {...rest}>
      <g stroke="#f3f1ec" strokeWidth="2.05" strokeLinecap="round">{TICKS.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}</g>
      <polygon points="13.12,1.28 18.88,1.28 16,5.76" fill="#e8832a" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#f3f1ec" strokeWidth="2.72" />
      <circle cx="16" cy="16" r="2.56" fill="#f3f1ec" fillOpacity="0.45" />
    </svg>
  )
}

export function GetItButton({ size = 'default', className }: { size?: 'default' | 'compact'; className?: string }) {
  const { t } = useI18n(), compact = size === 'compact'
  return (
    <m.a href={APP_STORE_URL} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.75 }}
      className={cn('group inline-flex items-center justify-center rounded-full bg-silver text-obsidian border border-silver/80 no-underline font-body font-bold leading-none whitespace-nowrap cursor-pointer transition-[background-color,border-color,color,opacity] duration-180 ease-ocular hover:bg-white hover:border-amber active:opacity-90', compact ? 'min-h-10 px-4 text-[0.86rem] gap-2' : 'min-h-[50px] px-4 xs:px-6 text-[clamp(0.82rem,3.8vw,0.98rem)] max-xs:whitespace-normal text-center gap-2.5', className)}>
      <svg viewBox="0 0 24 24" width="20" height="20" className="text-obsidian shrink-0" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
      </svg>
      <span>{compact ? t('cta.getApp') : t('cta.downloadAppStore')}</span>
      <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />
    </m.a>
  )
}

function LanguageSwitcher() {
  const { locale, t } = useI18n(), [open, setOpen] = useState(false), [hash, setHash] = useState(''), id = useId(), popRef = useRef<HTMLElement>(null)
  return (
    <>
      <button type="button" popoverTarget={id} aria-expanded={open} aria-controls={id} aria-label={t('a11y.selectLanguage')} className="ocular-key max-xs:[&>svg]:hidden inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full text-silver font-mono font-bold text-[0.72rem] leading-none tracking-[0.08em] cursor-pointer hover:text-amber">
        <Globe size={14} strokeWidth={1.9} aria-hidden="true" /><span>{LOCALE_META[locale].short}</span>
        <ChevronDown size={12} strokeWidth={2} aria-hidden="true" className={cn('transition-transform duration-180 ease-ocular motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      <nav ref={popRef} id={id} popover="auto" aria-label={t('a11y.language')} onToggle={(e) => { const next = e.newState === 'open'; if (next) setHash(window.location.hash); setOpen(next) }} className="lang-popover fixed top-[calc(var(--header)-4px)] right-(--gutter) left-auto bottom-auto m-0 min-w-[196px] p-1 rounded-[3px] bg-obsidian/96 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none text-silver">
        {SUPPORTED_LOCALES.map((code) => {
          const active = code === locale, meta = LOCALE_META[code]
          return (
            <a key={code} href={`${localePath(code)}${hash}`} hrefLang={meta.hreflang} lang={meta.htmlLang} aria-current={active ? 'page' : undefined} onClick={() => popRef.current?.hidePopover()}
              className={cn('flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-[0.84rem] font-body font-medium no-underline outline-none transition-colors duration-150', active ? 'text-amber bg-amber/10 font-semibold' : 'text-silver/88 hover:bg-silver/8 hover:text-silver focus-visible:bg-silver/8')}>
              <span>{meta.label}</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[0.7rem] tracking-[0.06em] opacity-75">{active && <Check size={12} strokeWidth={2.4} aria-hidden="true" />}<span>{meta.short}</span></span>
            </a>
          )
        })}
      </nav>
    </>
  )
}

export function Header({ active, progress, onJumpFrame }: { active: number; progress: MotionValue<number>; onJumpFrame: (index: number) => void }) {
  const { t } = useI18n()
  const menu = useRef<HTMLElement>(null)
  const id = useId()
  const links = <>
    {SCENES.slice(1).map((scene, i) => (
      <button key={scene.id} type="button" onClick={() => {menu.current?.hidePopover(); onJumpFrame(i+1)}}
        aria-current={i+1 === active ? 'step' : undefined}
        className={cn('inline-flex items-center gap-2 min-h-11 px-3 font-semibold text-sm cursor-pointer rounded-sm hover:bg-silver/8', i+1 === active && 'text-amber bg-amber/10')}>
        <span className="font-mono text-xs opacity-75" aria-hidden="true">{scene.code}</span>
        {t(`scenes.${scene.id}`)}
      </button>
    ))}
    <a href="#tiers" onClick={()=>menu.current?.hidePopover()} className="inline-flex items-center min-h-11 px-3 font-bold text-sm no-underline hover:underline">{t('recipes.freeBadge')} / Pro</a>
  </>
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 h-(--header) flex items-center justify-between gap-2.5 px-(--gutter) transition-[background-color,border-color] duration-300 ease-ocular reduced-transparency:bg-deep reduced-transparency:bg-none reduced-transparency:backdrop-blur-none', active > 0 ? 'bg-obsidian/94 border-b border-hair' : 'bg-[linear-gradient(180deg,rgba(8,9,11,0.9),rgba(8,9,11,0.52)_68%,rgba(8,9,11,0))] border-b border-transparent')}>
      <a href="#start" aria-label={t('a11y.backToTop')} onClick={(e) => { e.preventDefault(); onJumpFrame(0) }} className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] text-ink no-underline shrink-0">
        <MeniscusMark className="w-6 h-6" /><span className={cn(active > 0 && 'max-xs:hidden', 'font-wordmark font-bold text-[0.9rem] xs:text-[1.02rem] leading-none tracking-[0.14em]')}>OCULAR</span>
      </a>
      <nav aria-label={t('a11y.cameraFeatures')} className="hidden xl:flex items-center">{links}</nav>
      <div className="flex items-center justify-end gap-2.5 min-w-0">
        <AnimatePresence>{active > 0 && <m.div key="header-cta" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={SPRING_SHEET} ><GetItButton size="compact" className="min-h-[44px] max-xs:px-3 max-xs:text-xs max-xs:gap-1 max-xs:[&>span:last-child]:hidden" /></m.div>}</AnimatePresence>
        <LanguageSwitcher />
        <button type="button" popoverTarget={id} aria-label={t('a11y.cameraFeatures')} className="ocular-key xl:hidden rounded-full w-11 h-11 shrink-0 grid place-items-center"><Menu size={18}/></button>
        <nav ref={menu} popover="auto" id={id} aria-label={t('a11y.cameraFeatures')} className="xl:hidden fixed top-(--header) right-(--gutter) left-auto bottom-auto m-0 bg-deep text-silver rounded border border-hair p-2 max-h-[75svh] [&:popover-open]:flex flex-col">{links}</nav>
      </div>
      <m.div aria-hidden="true" style={{ scaleX: progress }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-amber/85" />
    </header>
  )
}

export const Footer = memo(function Footer({ className }: { className?: string }) {
  const { locale, t } = useI18n()
  return (
    <footer className={cn('relative z-2 snap-end bg-deep/95 border-t border-hair text-ink-subtle text-[0.86rem]', className)}>
      <div className="max-w-[1180px] mx-auto px-(--gutter) pt-5 pb-4 flex flex-col gap-3.5 tablet:flex-row tablet:items-center tablet:justify-between">
        <div className="flex flex-col gap-1"><span className="font-mono text-[0.74rem] tracking-[0.1em] uppercase text-silver/80">{t('footer.tagline')}</span><small className="text-[0.76rem] leading-[1.45] text-ink-subtle">{t('footer.trademark')}</small></div>
        <nav aria-label={t('a11y.footerNav')} className="flex flex-wrap gap-x-5 gap-y-0 font-mono text-[0.74rem] tracking-[0.08em] uppercase [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-[40px] [&_a]:text-ink-muted [&_a]:no-underline [&_a]:[overflow-wrap:anywhere] [&_a:hover]:text-silver">
          <a href="/privacy/">{t('footer.privacyPolicy')}</a><a href="/support/">{t('footer.support')}</a><a href="/film/" lang="en">Film looks</a><a href="/alternatives/" lang="en">Compare</a><a href="/faq/" lang="en">FAQ</a>
          <a href={EULA_URL} rel="noopener noreferrer">{t('footer.terms')}</a><a href={`mailto:${SUPPORT_EMAIL}`} className="normal-case tracking-[0.02em]">{SUPPORT_EMAIL}</a>
        </nav>
      </div>
      <nav aria-label={t('a11y.language')} className="max-w-[1180px] mx-auto px-(--gutter) pt-2.5 pb-4 border-t border-hair/60 flex flex-wrap gap-x-4 gap-y-1">
        {SUPPORTED_LOCALES.map((code) => {
          const meta = LOCALE_META[code]
          return (
            <a key={code} href={localePath(code)} hrefLang={meta.hreflang} lang={meta.htmlLang} aria-current={code === locale ? 'page' : undefined} className={cn('inline-flex items-center gap-1.5 text-[0.74rem] leading-[1.4] py-0.5 no-underline transition-colors duration-150', code === locale ? 'text-silver font-semibold' : 'text-ink-subtle hover:text-silver')}>
              {code === locale && <span className="w-1 h-1 rounded-full bg-amber shrink-0" aria-hidden="true" />}<span>{meta.label}</span>
            </a>
          )
        })}
      </nav>
    </footer>
  )
})

export function LanguageBanner() {
  const { locale } = useI18n()
  const [suggested, setSuggested] = useState<Locale | null>(() => {
    if (locale !== 'en' || typeof window === 'undefined' || window.location.pathname !== '/') return null
    try { if (window.localStorage.getItem(BANNER_DISMISSED_KEY) === '1') return null } catch { /* ignore */ }
    const detected = detectBrowserLocale()
    return detected && detected !== 'en' ? detected : null
  })
  const meta = suggested ? LOCALE_META[suggested] : null, href = suggested ? localePath(suggested) : ''
  return (
    <AnimatePresence>
      {suggested && meta && (
        <m.aside key={suggested} aria-label={meta.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={SPRING_SHEET} className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2*var(--gutter))] flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-[2px] bg-obsidian/94 border border-hair-strong backdrop-blur-md reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
          <a href={href} hrefLang={meta.hreflang} lang={meta.htmlLang} onClick={(e) => { if (window.location.hash) { e.preventDefault(); window.location.assign(`${href}${window.location.hash}`) } }} className="inline-flex items-center gap-1.5 text-silver hover:text-amber no-underline font-body text-[0.84rem] font-medium whitespace-nowrap"><span>{meta.suggestCta}</span><span aria-hidden="true">→</span></a>
          <button type="button" aria-label="Dismiss language suggestion" onClick={() => { try { window.localStorage.setItem(BANNER_DISMISSED_KEY, '1') } catch { /* ignore */ } setSuggested(null) }} className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[2px] text-ink-subtle hover:text-silver hover:bg-silver/10 cursor-pointer transition-colors duration-150"><X size={13} strokeWidth={2} aria-hidden="true" /></button>
        </m.aside>
      )}
    </AnimatePresence>
  )
}
