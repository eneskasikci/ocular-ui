import type { CSSProperties, RefObject } from 'react'
import { useCallback } from 'react'
import type { MotionValue } from 'motion/react'
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { CANISTER_SETTLE_AT, FRAME_CENTERS, SCENES, SCENE_INDEX_MAP } from '../../config'
import { useI18n } from '../../i18n'
import { HeroSlideshow } from '../HeroSlideshow'
import { PrivacyStage } from '../scenes/Privacy'
import { TiersStage } from '../scenes/Tiers'
import { CalloutLeaderSVG } from './CalloutLeaderSVG'
import { FilmFrameSlide } from './FilmFrameSlide'
import { StockProofSwitcher } from './StockProofSwitcher'

interface FilmStripStageProps {
  stageRef: RefObject<HTMLElement | null>
  isDesktop: boolean
  activeFrame: number
  onActiveFrameChange: (index: number) => void
  onExplore: () => void
  progressOutput: MotionValue<number>
}

const CANISTER_STAGE_VARS = {
  '--canister-w': 'min(92vw, 900px, 92svh)',
  '--strip-w': 'calc(var(--canister-w) * 0.68)',
} as CSSProperties

/**
 * Continuous Photorealistic Film Roll Stage:
 * - Opens on `HeroSlideshow` at scroll progress 0.
 * - On scroll, the hero glides upward while a giant Ocular 135 canister fades in at center
 *   and shrinks smoothly into its top dispensing position (`CANISTER_SETTLE_AT`).
 * - One continuous 35mm film strip matching the canister velvet mouth width (`--strip-w`)
 *   then extrudes straight downward to the bottom of the viewport with zero detachment.
 */
export function FilmStripStage({
  stageRef,
  isDesktop,
  activeFrame,
  onActiveFrameChange,
  onExplore,
  progressOutput,
}: FilmStripStageProps) {
  const { t } = useI18n()
  const reduce = Boolean(useReducedMotion())
  const interactive3d = isDesktop && !reduce

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 170, damping: 28, mass: 0.35 })

  const heroY = useTransform(smoothProgress, [0, 0.11], ['0%', '-100%'])
  const heroOpacity = useTransform(smoothProgress, [0.05, 0.11], [1, 0])

  const canisterOpacity = useTransform(smoothProgress, [0.02, 0.08], [0, 1])
  const canisterScale = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], [1.5, 1.0])
  const canisterY = useTransform(smoothProgress, [0.02, CANISTER_SETTLE_AT], ['22vh', '0vh'])

  // flex-col-reverse orders frames bottom-to-top (01A at bottom -> 05A at top),
  // so pulling stripY from -100% to 0% feeds 01A..05A straight down out of the canister lip.
  const stripY = useTransform(
    smoothProgress,
    [CANISTER_SETTLE_AT, FRAME_CENTERS[1], FRAME_CENTERS[2], FRAME_CENTERS[3], FRAME_CENTERS[4], FRAME_CENTERS[5]],
    ['-100%', '-80%', '-60%', '-40%', '-20%', '0%'],
  )

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    progressOutput.set(v)
    if (!interactive3d) return
    let best = 0
    let bestDist = Infinity
    for (let i = 0; i < FRAME_CENTERS.length; i += 1) {
      const dist = Math.abs(v - FRAME_CENTERS[i])
      if (dist < bestDist) {
        bestDist = dist
        best = i
      }
    }
    if (best !== activeFrame) onActiveFrameChange(best)
  })

  const bindMobileObserver = useCallback((el: HTMLElement | null) => {
    stageRef.current = el
    if (!el || interactive3d) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const idx = SCENE_INDEX_MAP.get(e.target.id)
          if (idx !== undefined) onActiveFrameChange(idx)
        }
      },
      { rootMargin: '-40% 0px -45% 0px' },
    )
    for (const s of SCENES) {
      const node = document.getElementById(s.id)
      if (node) io.observe(node)
    }
    return () => io.disconnect()
  }, [interactive3d, onActiveFrameChange, stageRef])

  const canisterVisual = (
    <div
      className={
        interactive3d
          ? 'relative z-30 w-[var(--canister-w)] -translate-x-[3.8%] -mt-[22px]'
          : 'relative z-30 w-[min(98vw,480px)] -translate-x-[3.8%]'
      }
    >
      {/* Lightweight static radial shadow behind canister (no live GPU drop-shadow filter) */}
      <div
        className="pointer-events-none absolute -inset-x-6 -bottom-4 top-6 -z-1 bg-[radial-gradient(ellipse_62%_50%_at_52%_58%,rgba(0,0,0,0.72),transparent_72%)]"
      />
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
      <FilmFrameSlide
        id="stocks"
        headingId="h-stocks"
        code="01A · STOCKS"
        brand="ON-DEVICE METAL"
        heading={t('film.stocksHeading')}
        lede={t('film.stocksLede')}
        active={activeFrame === 1}
        isLast={interactive3d}
        isDesktop={interactive3d}
      >
        <StockProofSwitcher reducedMotion={reduce} />
      </FilmFrameSlide>

      <FilmFrameSlide
        id="filmroll"
        headingId="h-filmroll"
        code="02A · FILM ROLL"
        brand="C1–C7 · R1–R3 · 12 STOCKS"
        heading={t('film.rollHeading')}
        lede={t('film.rollLede')}
        active={activeFrame === 2}
        isDesktop={interactive3d}
      >
        <div className="relative mx-auto w-[164px] tablet:w-[172px] aspect-[1320/2868] rounded-[22px] border border-silver/20 bg-obsidian overflow-visible shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
          <div className="w-full h-full rounded-[inherit] overflow-hidden">
            <img
              src="/captures/02-film-roll-open.webp"
              width={780}
              height={1695}
              alt={t('film.altFilmRoll')}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </div>
          <CalloutLeaderSVG
            point={[0.77, 0.725]}
            elbow={[0.62, 0.57]}
            label={t('film.calloutDefault')}
            align="left"
            active={!interactive3d || activeFrame === 2}
            reducedMotion={reduce}
          />
          <CalloutLeaderSVG
            point={[0.88, 0.675]}
            elbow={[0.68, 0.45]}
            label={t('film.calloutTune')}
            align="left"
            active={!interactive3d || activeFrame === 2}
            reducedMotion={reduce}
          />
        </div>
      </FilmFrameSlide>

      <FilmFrameSlide
        id="prohud"
        headingId="h-prohud"
        code="03A · PRO HUD"
        brand="FREE CALM · PRO RANGEFINDER"
        heading={t('film.hudHeading')}
        lede={t('film.hudLede')}
        active={activeFrame === 3}
        isDesktop={interactive3d}
      >
        <div className="grid grid-cols-2 gap-3 items-end">
          <figure className="m-0 flex flex-col items-center gap-1.5">
            <div className="w-full max-w-[126px] aspect-[1320/2868] rounded-[16px] border border-hair-strong bg-obsidian overflow-hidden">
              <img
                src="/captures/01-viewfinder-free.webp"
                width={780}
                height={1695}
                alt={t('film.altHudFree')}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>
            <figcaption className="font-mono font-bold text-[11px] tracking-[0.08em] uppercase text-emerald-ink text-center">
              {t('film.hudFreeLabel')}
            </figcaption>
          </figure>
          <figure className="m-0 flex flex-col items-center gap-1.5">
            <div className="w-full max-w-[126px] aspect-[1320/2868] rounded-[16px] border border-amber/45 bg-obsidian overflow-hidden shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
              <img
                src="/captures/01-viewfinder.webp"
                width={780}
                height={1695}
                alt={t('film.altHudPro')}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>
            <figcaption className="font-mono font-bold text-[11px] tracking-[0.08em] uppercase text-amber text-center">
              {t('film.hudProLabel')}
            </figcaption>
          </figure>
        </div>
      </FilmFrameSlide>

      <FilmFrameSlide
        id="darkroom"
        headingId="h-darkroom"
        code="04A · DARKROOM"
        brand="BAYER RAW · PRORAW · RECIPE FRAME"
        heading={t('film.darkroomHeading')}
        lede={t('film.darkroomLede')}
        active={activeFrame === 4}
        isDesktop={interactive3d}
      >
        <div className="grid grid-cols-2 gap-3 items-center">
          <div className="relative mx-auto w-full max-w-[126px] aspect-[1320/2868] rounded-[16px] border border-silver/20 bg-obsidian overflow-visible z-10">
            <div className="w-full h-full rounded-[inherit] overflow-hidden">
              <img
                src="/captures/05-darkroom-redevelop.webp"
                width={780}
                height={1695}
                alt={t('film.altDarkroom')}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>
            <CalloutLeaderSVG
              point={[0.13, 0.92]}
              elbow={[0.06, 0.82]}
              label={t('film.calloutOrig')}
              align="right"
              active={!interactive3d || activeFrame === 4}
              reducedMotion={reduce}
            />
            <CalloutLeaderSVG
              point={[0.50, 0.745]}
              elbow={[0.06, 0.56]}
              label={t('film.calloutParamTune')}
              align="right"
              active={!interactive3d || activeFrame === 4}
              reducedMotion={reduce}
            />
          </div>
          <div className="mx-auto w-full max-w-[126px] aspect-[1320/2868] rounded-[16px] border border-silver/20 bg-obsidian overflow-hidden">
            <img
              src="/captures/06-darkroom-export.webp"
              width={780}
              height={1695}
              alt={t('film.altExport')}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </FilmFrameSlide>

      <FilmFrameSlide
        id="privacy"
        headingId="h-privacy"
        code="05A · PRIVACY & PRO"
        brand="IPAD RAIL · ZERO ACCOUNTS"
        heading={t('film.privacyHeading')}
        lede={t('film.privacyLede')}
        active={activeFrame === 5}
        isLast={!interactive3d}
        isDesktop={interactive3d}
      >
        <div className="flex flex-col gap-3 items-center">
          <div className="w-full max-w-[235px] aspect-[2064/2752] max-h-[310px] rounded-[14px] border border-silver/20 bg-obsidian overflow-hidden shadow-[0_12px_24px_rgba(0,0,0,0.58)]">
            <img
              src="/captures/ipad-trailing-rail.webp"
              width={1280}
              height={1707}
              alt={t('film.altIpad')}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </FilmFrameSlide>
    </>
  )

  return (
    <>
      {interactive3d ? (
        <section ref={stageRef} className="relative h-[700vh]" aria-label={t('a11y.cameraFeatures')}>
          <div className="sticky top-0 h-[100svh] overflow-hidden">
            {/* Layer 1: Full-viewport Hero Photo Slideshow that glides up as user scrolls */}
            <m.div
              style={{
                y: heroY,
                opacity: heroOpacity,
                pointerEvents: activeFrame === 0 ? 'auto' : 'none',
              }}
              className={
                activeFrame >= 2
                  ? 'absolute inset-0 z-40 invisible pointer-events-none'
                  : 'absolute inset-0 z-40 will-change-transform'
              }
            >
              <HeroSlideshow inDeck paused={activeFrame > 0} onExplore={onExplore} />
            </m.div>

            {/* Layer 2: Canister settles cleanly below header, then feeds one unbroken 35mm strip downward */}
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

              {/* Continuous strip scissor aligned flush with canister velvet light-trap mouth */}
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
            ref={bindMobileObserver}
            className="relative w-full max-w-[960px] mx-auto px-[var(--gutter)] pt-8 pb-12 flex flex-col items-center overflow-x-clip"
            aria-label={t('a11y.cameraFeatures')}
          >
            <div className="relative z-30 flex flex-col items-center w-full pointer-events-none select-none" aria-hidden="true">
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

      <section
        id="tiers"
        aria-labelledby="h-tiers"
        className="min-h-[100svh] max-w-[1100px] mx-auto px-[var(--gutter)] py-20 flex flex-col items-center justify-center border-t border-hair/40"
      >
        <TiersStage headingId="h-tiers" />
      </section>

      <section
        id="download"
        aria-labelledby="h-download"
        className="min-h-[100svh] max-w-[1100px] mx-auto px-[var(--gutter)] py-20 flex flex-col items-center justify-center border-t border-hair/40"
      >
        <PrivacyStage headingId="h-download" />
      </section>
    </>
  )
}
