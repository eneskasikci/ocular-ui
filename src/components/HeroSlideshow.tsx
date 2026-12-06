import { memo, useCallback, useState, type CSSProperties } from 'react'
import { Pause, Play } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { HERO_SIZES, PHOTOS, type PhotoAsset } from '../data/photos'
import { useI18n } from '../i18n'
import { cn } from '../lib/cn'
import { GetItButton } from './GetItButton'
import { MeniscusMark } from './MeniscusMark'

interface Props {
  id?: string
  onExplore?: () => void
  paused?: boolean
  inDeck?: boolean
}

const STEP_BTN =
  'ocular-key min-w-[44px] min-h-[44px] rounded-full text-silver font-body font-semibold text-[1.1rem] leading-none inline-flex items-center justify-center cursor-pointer hover:text-amber'
const stepDelay = (i: number) => ({ '--i': i } as CSSProperties)

const SlideCard = memo(function SlideCard({
  photo,
  index,
  isDuplicate,
  reduceMotion,
}: {
  photo: PhotoAsset
  index: number
  isDuplicate: boolean
  reduceMotion: boolean
}) {
  const dissolve = !reduceMotion || index > 0
  return (
    <figure
      aria-hidden={isDuplicate || undefined}
      className={cn(
        'relative m-0 flex-none h-full snap-center w-[86vw] xs:w-[clamp(320px,36vw,520px)] overflow-hidden bg-obsidian',
        dissolve && '-ml-[44px] xs:-ml-[60px] soft-dissolve-left',
      )}
    >
      <picture>
        <source type="image/avif" srcSet={photo.avifSrcSet} sizes={HERO_SIZES} />
        <img
          src={photo.src}
          srcSet={photo.webpSrcSet}
          sizes={HERO_SIZES}
          alt={isDuplicate ? '' : photo.alt}
          className="absolute inset-0 w-full h-full object-cover block select-none [-webkit-user-drag:none]"
          style={{ objectPosition: photo.objectPosition }}
          fetchPriority={!isDuplicate && index === 0 ? 'high' : undefined}
          loading={isDuplicate || index > 2 ? 'lazy' : 'eager'}
          decoding="async"
          draggable={false}
        />
      </picture>
      <span
        className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(8,9,11,0.48)_0%,rgba(8,9,11,0.08)_26%,rgba(8,9,11,0.12)_64%,rgba(8,9,11,0.78)_100%)]"
        aria-hidden="true"
      />
      <figcaption
        className="absolute left-[64px] xs:left-[80px] right-5 bottom-[144px] xs:bottom-[96px] z-3 flex items-baseline justify-between gap-3 pointer-events-none text-left [text-shadow:0_1px_12px_rgba(0,0,0,0.82)]"
        aria-hidden="true"
      >
        <span className="font-mono font-bold text-[12px] leading-none tracking-[0.1em] shrink-0 text-silver/70">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="flex flex-col min-w-0 items-end text-right">
          <span className="font-display font-bold text-[0.9rem] leading-[1.15] tracking-(--display-tracking) text-silver truncate max-w-full">
            {photo.name}
          </span>
          <span className="font-mono font-medium text-[11px] leading-[1.25] tracking-[0.08em] text-silver/74 uppercase whitespace-nowrap">
            {photo.exif}
          </span>
        </span>
      </figcaption>
    </figure>
  )
})

export const HeroSlideshow = memo(function HeroSlideshow({ id, onExplore, paused, inDeck }: Props) {
  const { t } = useI18n()
  const reduceMotion = Boolean(useReducedMotion())
  const [userPaused, setUserPaused] = useState(false)
  const [offscreen, setOffscreen] = useState(false)

  const observeSection = useCallback((el: HTMLElement | null) => {
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const isDeck = inDeck ?? paused !== undefined
  const isPaused = Boolean(paused) || userPaused || offscreen

  return (
    <section
      ref={observeSection}
      id={id ?? (isDeck ? undefined : 'start')}
      aria-labelledby="h-hero"
      className={cn(
        'relative h-svh min-h-[580px] overflow-hidden bg-obsidian',
        isPaused && 'is-paused',
      )}
    >
      <div className="absolute inset-0 z-1 overflow-hidden">
        <div
          className={cn(
            'flex h-full',
            reduceMotion
              ? 'w-full overflow-x-auto [scroll-snap-type:x_mandatory] [scrollbar-width:thin]'
              : 'w-max slideshow-track-drift',
            isPaused && 'is-paused',
          )}
        >
          {(reduceMotion ? [false] : [false, true]).flatMap((dup) =>
            PHOTOS.map((photo, index) => (
              <SlideCard
                key={dup ? `${photo.id}-dup` : photo.id}
                photo={photo}
                index={index}
                isDuplicate={dup}
                reduceMotion={reduceMotion}
              />
            )),
          )}
        </div>
      </div>

      <div className="relative z-5 h-full pt-[calc(var(--header)+12px)] flex flex-col justify-between pointer-events-none">
        <div
          className="absolute inset-0 -z-1 pointer-events-none bg-[linear-gradient(180deg,rgba(8,9,11,0.56)_0%,rgba(8,9,11,0)_22%,rgba(8,9,11,0)_68%,rgba(8,9,11,0.64)_100%),radial-gradient(58%_48%_at_50%_46%,rgba(8,9,11,0.78)_0%,rgba(8,9,11,0.44)_58%,rgba(8,9,11,0)_100%)]"
          aria-hidden="true"
        />

        {/* Variant C Viewfinder Hairline Frame Lockup */}
        <div className="my-auto px-(--gutter) w-full flex justify-center">
          <div className="relative flex flex-col items-center text-center gap-3.5 max-w-[760px] w-full px-6 py-7 xs:px-10 xs:py-9">
            <span className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l border-silver/50" aria-hidden="true" />
            <span className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t border-r border-silver/50" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b border-l border-silver/50" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r border-silver/50" aria-hidden="true" />

            <div className="hero-in inline-flex items-center gap-2.5" style={stepDelay(0)}>
              <MeniscusMark className="w-6 h-6 xs:w-7 xs:h-7 shrink-0" />
              <span className="font-wordmark font-bold text-[0.95rem] xs:text-[1.12rem] leading-none tracking-[0.18em] text-silver/95">
                OCULAR
              </span>
            </div>
            <h1
              id="h-hero"
              className="hero-in font-display font-bold text-[clamp(1.85rem,4.7vw,3.15rem)] leading-[1.04] tracking-(--display-tracking) text-silver max-w-full [text-shadow:0_4px_28px_rgba(0,0,0,0.55)]"
              style={stepDelay(1)}
            >
              {t('hero.headline').split(/(?<=\.\s|。)/).map((s) => s.trim()).filter(Boolean).map((line) => (
                <span key={line} className="block xs:whitespace-nowrap">{line}</span>
              ))}
            </h1>
            <p
              className="hero-in font-body font-normal text-[clamp(0.96rem,1.8vw,1.14rem)] leading-[1.45] text-silver/88 max-w-[44ch] m-0 tracking-[-0.01em] [text-shadow:0_2px_16px_rgba(0,0,0,0.65)]"
              style={stepDelay(2)}
            >
              {t('hero.tagline')}
            </p>
            <div className="hero-in pointer-events-auto flex justify-center mt-1" style={stepDelay(3)}>
              <GetItButton />
            </div>
            <div
              className="hero-in m-0 font-mono font-medium text-[12px] leading-[1.5] tracking-[0.04em] uppercase text-silver/76 [text-shadow:0_1px_10px_rgba(0,0,0,0.75)]"
              style={stepDelay(4)}
            >
              {t('hero.subline')}
            </div>
          </div>
        </div>

        {/* Lower Fractal Haze Fluted-Glass Telemetry Band */}
        <div
          className="hero-in relative w-full border-t border-silver/18 bg-obsidian/72"
          style={stepDelay(5)}
        >
          <div className="pointer-events-none absolute inset-0 fractal-ribs opacity-75 reduced-transparency:hidden" aria-hidden="true" />
          <div className="relative z-1 w-full max-w-[1180px] mx-auto px-(--gutter) py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 min-w-0">
              {!reduceMotion && (
                <button
                  type="button"
                  className={cn(STEP_BTN, 'pointer-events-auto')}
                  onClick={() => setUserPaused((v) => !v)}
                  aria-label={userPaused ? t('a11y.playSlideshow') : t('a11y.pauseSlideshow')}
                >
                  {userPaused ? <Play size={13} fill="currentColor" aria-hidden="true" /> : <Pause size={13} fill="currentColor" aria-hidden="true" />}
                </button>
              )}
              <span className="font-mono font-medium text-[11px] leading-[1.2] tracking-[0.08em] text-silver/76 uppercase">
                {t('hero.shotWithOcular')}
              </span>
            </div>
            <a
              href="#stocks"
              onClick={(e) => { if (!onExplore) return; e.preventDefault(); onExplore() }}
              className="pointer-events-auto inline-flex items-center gap-3 min-h-[44px] text-silver no-underline font-mono font-bold text-[11px] tracking-[0.14em] uppercase transition-colors duration-180 hover:text-amber"
            >
              <span className="scroll-cue-line block w-px h-5 bg-current origin-top" aria-hidden="true" />
              <span>{t('film.scrollPrompt')}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
})
