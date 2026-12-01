import { memo } from 'react'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { GetItButton } from '../GetItButton'
import { Reveal } from '../Reveal'

const LIST_CLS =
  'list-none m-0 p-0 [&_li]:flex [&_li]:items-baseline [&_li]:justify-between [&_li]:gap-4 [&_li]:py-2.5 [&_li]:border-t [&_li]:border-hair [&_li]:text-[0.92rem] [&_span]:text-ink-muted [&_b]:font-mono [&_b]:font-bold [&_b]:text-[0.78rem] [&_b]:leading-[1.2] [&_b]:tracking-[0.04em] [&_b]:text-right'

export const TiersStage = memo(function TiersStage({ headingId }: { headingId: string }) {
  const { t, messages } = useI18n()
  const tiers = [
    {
      index: '01',
      name: 'Ocular',
      badge: t('recipes.freeBadge'),
      isPro: false,
      rows: messages['tiers.freeRows'],
      colCls: 'bg-obsidian',
      badgeCls: 'text-ink-subtle border-hair',
      valCls: '[&_b]:text-silver',
    },
    {
      index: '02',
      name: 'Ocular Pro',
      badge: 'PRO',
      isPro: true,
      rows: messages['tiers.proRows'],
      colCls: 'bg-[radial-gradient(120%_90%_at_100%_0%,rgba(122,28,46,0.34),rgba(8,9,11,0.96)_62%)]',
      badgeCls: 'text-amber border-amber/55 bg-amber/8',
      valCls: '[&_b]:text-emerald-ink',
    },
  ] as const

  return (
    <div className="w-full max-w-[960px] flex flex-col gap-5">
      <div>
        <h2
          id={headingId}
          className="font-display font-bold text-[clamp(1.75rem,4.2vw,2.85rem)] leading-[0.98] tracking-(--display-tracking) text-silver max-w-[22ch] [overflow-wrap:break-word]"
        >
          {t('tiers.heading')}
        </h2>
        <p className="text-[clamp(0.98rem,2vw,1.08rem)] leading-[1.5] text-ink-muted max-w-[40ch] mt-2.5 mb-0 tracking-[-0.01em]">{t('tiers.lede')}</p>
      </div>

      {/* 35mm film strip: two frames (Free, Pro) between sprocket rows, edge-print frame numbers. */}
      <div className="film-strip px-2.5 xs:px-3 py-1.5 flex flex-col gap-1.5">
        <div className="grid grid-cols-2 px-1 font-mono font-bold text-[0.58rem] leading-none tracking-[0.18em] text-amber/70" aria-hidden="true">
          <span>OCULAR 400</span>
          <span className="text-right">135 · 36</span>
        </div>
        <div className="film-sprockets" aria-hidden="true" />
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
          {tiers.map((tier) => (
            <article key={tier.name} className={cn('relative rounded-[10px] px-5 py-6 xs:px-7 xs:py-7', tier.colCls)}>
              <header className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-baseline gap-2.5">
                  <span className={cn('font-mono font-bold text-[0.72rem] tracking-[0.14em]', tier.isPro ? 'text-amber' : 'text-ink-subtle')}>
                    {tier.index}
                  </span>
                  <h3 className="font-display font-bold text-[1.35rem] leading-[1.05] tracking-(--display-tracking) text-silver">{tier.name}</h3>
                </div>
                <span className={cn('inline-flex items-center min-h-[24px] px-2 rounded-full border font-mono font-bold text-[0.68rem] leading-none tracking-[0.12em] uppercase', tier.badgeCls)}>
                  {tier.badge}
                </span>
              </header>
              <ul className={cn(LIST_CLS, tier.valCls)}>
                {tier.rows.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}
              </ul>
            </article>
          ))}
        </div>
        <div className="film-sprockets" aria-hidden="true" />
        <div className="grid grid-cols-2 px-1 font-mono font-bold text-[0.58rem] leading-none tracking-[0.18em] text-amber/70" aria-hidden="true">
          <span>▸ 01</span>
          <span>▸ 02</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="relative flex-1 basis-[320px] flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3 border-l-2 border-emerald bg-obsidian/72 backdrop-blur-sm text-ink text-[0.92rem] reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
          <span className="inline-flex items-center gap-2 font-mono font-bold text-[0.72rem] leading-none tracking-[0.12em] uppercase text-emerald-ink whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" aria-hidden="true" />
            <b>{t('tiers.trialBadge')}</b>
          </span>
          <span className="text-ink-muted">{t('tiers.trialCopy')}</span>
        </div>
        <GetItButton className="shrink-0 w-full xs:w-auto" />
      </div>
      <a className="self-start inline-flex items-center gap-1.5 min-h-[36px] font-mono text-[0.78rem] font-bold tracking-[0.08em] uppercase text-silver/85 no-underline hover:text-amber" href="/support/#faq-heading">
        <span>{t('tiers.readFaq')}</span>
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
})

export const Tiers = () => (
  <section className="max-w-[1100px] mx-auto px-[var(--gutter)] py-[72px] flex flex-col justify-center gap-5" id="tiers" aria-labelledby="h-tiers">
    <Reveal><TiersStage headingId="h-tiers" /></Reveal>
  </section>
)
