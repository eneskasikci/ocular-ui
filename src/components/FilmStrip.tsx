import type { CSSProperties } from 'react'
import { useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent } from 'motion/react'
import { useFilmNavigation } from './useFilmNavigation'
import { StockProofSwitcher } from './StockProofSwitcher'
import { FilmFrame } from './FilmFrame'
import { TiersStage } from './TiersStage'
import { PrivacyStage } from './PrivacyStage'
import { Footer } from './Footer'
import { Header } from './Header'
import { LanguageBanner } from './LanguageSwitcher'
import * as m from 'motion/react-m'
import { CANISTER_SETTLE_AT, cn, FRAME_CENTERS, SCENES } from '../config'
import { useI18n } from '../i18n'
import { Capture, Comparison } from './Capture'
import { HeroSlideshow } from './HeroSlideshow'

const CANISTER_STAGE_VARS = {
  '--canister-w': 'min(66vw, 68svh, 720px)',
  '--strip-w': 'min(86vw, 880px)',
} as CSSProperties
const PHONE_FRAME = 'mx-auto w-full max-w-[180px] aspect-[1320/2868] rounded-[16px] border bg-obsidian'
const SECTION_CLS =
  'min-h-[100svh] max-w-[1100px] mx-auto px-[var(--gutter)] py-20 flex flex-col items-center justify-center border-t border-hair/40 snap-start snap-always'
export function HomePage() {
  const { t } = useI18n()
  const { activeFrame, stageRef, interactive3d, reduce, bindPageObserver, onJumpFrame, onExplore } =
    useFilmNavigation()
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 170, damping: 28, mass: 0.35 })
  const progress = useMotionValue(0)
  useMotionValueEvent(smoothProgress, 'change', (value) => progress.set(value))
  const heroY = useTransform(smoothProgress, [0, 0.11], ['0%', '-100%']),
    heroOpacity = useTransform(smoothProgress, [0.05, 0.11], [1, 0])
  const canisterOpacity = useTransform(smoothProgress, [0.02, 0.08], [0, 1]),
    canisterScale = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], [1.5, 1.0]),
    canisterY = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], ['22vh', '0vh'])
  const stripY = useTransform(
    smoothProgress,
    [CANISTER_SETTLE_AT, ...FRAME_CENTERS.slice(1)],
    ['-100%', '-80%', '-60%', '-40%', '-20%', '0%'],
  )
  const canisterVisual = (
    <div
      className={cn(
        'relative z-30 -translate-x-[3.8%]',
        interactive3d ? 'w-[var(--canister-w)] -mt-[22px]' : 'w-[min(98vw,480px)]',
      )}
    >
      <div className="pointer-events-none absolute -inset-x-6 -bottom-4 top-6 -z-1 bg-[radial-gradient(ellipse_62%_50%_at_52%_58%,rgba(0,0,0,0.72),transparent_72%)]" />
      <img
        src="/filmstrip/ocular-canister-head.webp"
        width={830}
        height={348}
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        className="w-full h-auto block"
      />
    </div>
  )

  const cards = (
    <>
      <FilmFrame
        id="stocks"
        code="01A · STOCKS"
        brand="ON-DEVICE METAL"
        heading={t('film.stocksHeading')}
        lede={t('film.stocksLede')}
        active={activeFrame === 1}
        isLast={interactive3d}
        isDesktop={interactive3d}
      >
        <StockProofSwitcher reducedMotion={reduce} />
      </FilmFrame>
      <FilmFrame
        id="filmroll"
        code="02A · FILM ROLL"
        brand="C1–C7 · R1–R3 · 12 STOCKS"
        heading={t('film.rollHeading')}
        lede={t('film.rollLede')}
        active={activeFrame === 2}
        isDesktop={interactive3d}
      >
        <div className="relative mx-auto w-full max-w-[188px] aspect-[1320/2868] rounded-[22px] border border-silver/20 bg-obsidian overflow-visible shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
          <div className="w-full h-full rounded-[inherit] overflow-hidden">
            <Capture src="/captures/02-film-roll-open.webp" alt={t('film.altFilmRoll')} />
          </div>
        </div>
      </FilmFrame>
      <FilmFrame
        id="prohud"
        code="03A · PRO HUD"
        brand="FREE CALM · PRO RANGEFINDER"
        heading={t('film.hudHeading')}
        lede={t('film.hudLede')}
        active={activeFrame === 3}
        isDesktop={interactive3d}
      >
        <Comparison />
      </FilmFrame>
      <FilmFrame
        id="darkroom"
        code="04A · DARKROOM"
        brand="BAYER RAW · PRORAW · RECIPE FRAME"
        heading={t('film.darkroomHeading')}
        lede={t('film.darkroomLede')}
        active={activeFrame === 4}
        isDesktop={interactive3d}
      >
        <div className="grid tablet:grid-cols-[1fr_76px] gap-3 items-center">
          <Comparison raw />
          <div className="grid grid-cols-2 tablet:grid-cols-1 gap-2 max-w-[210px] mx-auto">
            <div className={cn(PHONE_FRAME, 'relative border-silver/20 overflow-visible z-10')}>
              <div className="w-full h-full rounded-[inherit] overflow-hidden">
                <Capture src="/captures/05-darkroom-redevelop.webp" alt={t('film.altDarkroom')} />
              </div>
            </div>
            <div className={cn(PHONE_FRAME, 'border-silver/20 overflow-hidden')}>
              <Capture src="/captures/06-darkroom-export.webp" alt={t('film.altExport')} />
            </div>
          </div>
        </div>
      </FilmFrame>
      <FilmFrame
        id="privacy"
        code="05A · PRIVACY & PRO"
        brand="IPAD RAIL · ZERO ACCOUNTS"
        heading={t('film.privacyHeading')}
        lede={t('film.privacyLede')}
        active={activeFrame === 5}
        isLast={!interactive3d}
        isDesktop={interactive3d}
      >
        <div className="mx-auto w-full max-w-[290px] aspect-[2064/2752] rounded-[14px] border border-silver/20 bg-obsidian overflow-hidden shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
          <Capture
            src="/captures/ipad-trailing-rail.webp"
            width={1280}
            height={1707}
            alt={t('film.altIpad')}
          />
        </div>
      </FilmFrame>
    </>
  )

  return (
    <>
      <div className="fixed inset-0 -z-3 bg-obsidian [contain:strict]" aria-hidden="true" />
      <div
        className="fixed inset-0 -z-2 pointer-events-none bg-[radial-gradient(80%_60%_at_50%_15%,rgba(122,28,46,0.16),rgba(8,9,11,0)_68%)] reduced-transparency:hidden"
        aria-hidden="true"
      />
      <a
        className="fixed left-(--gutter) -top-[100px] focus:top-2 z-100 px-4 py-3 bg-silver text-obsidian rounded-lg font-bold"
        href="#main"
      >
        {t('a11y.skipToContent')}
      </a>
      <Header active={activeFrame} progress={progress} onJumpFrame={onJumpFrame} />
      <main id="main" ref={bindPageObserver}>
        {interactive3d ? (
          <section ref={stageRef} className="relative h-[700svh]" aria-label={t('a11y.cameraFeatures')}>
            {FRAME_CENTERS.map((c, i) => (
              <div
                key={SCENES[i].id}
                data-page={SCENES[i].id}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 h-[100svh] snap-start snap-always"
                style={{ top: `calc((100% - 100svh) * ${c})` }}
              />
            ))}
            <div className="sticky top-0 h-[100svh] overflow-hidden">
              <m.div
                inert={activeFrame !== 0}
                style={{ y: heroY, opacity: heroOpacity, pointerEvents: activeFrame === 0 ? 'auto' : 'none' }}
                className={
                  activeFrame >= 2
                    ? 'absolute inset-0 z-40 invisible pointer-events-none'
                    : 'absolute inset-0 z-40 will-change-transform'
                }
              >
                <HeroSlideshow paused={activeFrame > 0} onExplore={onExplore} />
              </m.div>
              <div
                style={CANISTER_STAGE_VARS}
                className="relative z-20 h-full pt-[calc(var(--header)+4px)] px-[var(--gutter)] flex flex-col items-center justify-start"
              >
                <m.div
                  style={{
                    opacity: canisterOpacity,
                    scale: canisterScale,
                    y: canisterY,
                    transformOrigin: '50% 50%',
                  }}
                  className="relative z-30 flex flex-col items-center w-full pointer-events-none select-none will-change-transform"
                  aria-hidden="true"
                >
                  {canisterVisual}
                </m.div>
                <div className="relative z-20 -mt-2 w-[var(--strip-w)] flex-1 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-7 z-30 bg-gradient-to-b from-black/92 via-black/48 to-transparent"
                  />
                  <m.div
                    style={{ y: stripY }}
                    className="flex flex-col-reverse w-full will-change-transform shadow-[0_14px_28px_rgba(0,0,0,0.62)]"
                  >
                    {cards}
                  </m.div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
            <HeroSlideshow id="start" onExplore={onExplore} />
            <section
              className="relative w-full max-w-[960px] mx-auto px-[var(--gutter)] pt-8 pb-12 flex flex-col items-center overflow-x-clip"
              aria-label={t('a11y.cameraFeatures')}
            >
              <div
                className="relative z-30 flex flex-col items-center w-full pointer-events-none select-none"
                aria-hidden="true"
              >
                {canisterVisual}
              </div>
              <div className="relative z-20 -mt-1.5 w-full flex flex-col gap-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-5 z-30 bg-gradient-to-b from-black/90 via-black/45 to-transparent"
                />
                {cards}
              </div>
            </section>
          </>
        )}
        <section id="tiers" aria-labelledby="h-tiers" className={SECTION_CLS}>
          <TiersStage />
        </section>
        <section id="download" aria-labelledby="h-download" className={SECTION_CLS}>
          <PrivacyStage />
        </section>
      </main>
      <Footer />
      <LanguageBanner />
    </>
  )
}
