import { useI18n } from '../i18n'
import { GetItButton } from './Chrome'
export function TiersStage() {
  const { t, messages } = useI18n()
  return (
    <div className="w-full max-w-[960px] flex flex-col gap-5">
      <div>
        <h2
          id="h-tiers"
          className="font-display font-bold text-[clamp(1.75rem,4.2vw,2.85rem)] leading-[0.98] tracking-(--display-tracking) text-silver max-w-[22ch] [overflow-wrap:break-word]"
        >
          {t('tiers.heading')}
        </h2>
        <p className="text-[clamp(0.98rem,2vw,1.08rem)] leading-[1.5] text-ink-muted max-w-[40ch] mt-2.5 mb-0 tracking-[-0.01em]">
          {t('tiers.lede')}
        </p>
      </div>
      <div className="film-strip px-2.5 xs:px-3 py-1.5 flex flex-col gap-1.5">
        <div
          className="grid grid-cols-2 px-1 font-mono font-bold text-[11px] leading-none tracking-[0.16em] text-amber"
          aria-hidden="true"
        >
          <span>OCULAR 400</span>
          <span className="text-right">135 · 36</span>
        </div>
        <div className="film-sprockets" aria-hidden="true" />
        <table
          aria-labelledby="h-tiers"
          className="w-full table-fixed text-left text-[0.84rem] xs:text-base leading-snug bg-obsidian [overflow-wrap:anywhere] hyphens-auto [&_td]:p-2 [&_th]:p-2 xs:[&_td]:p-4 xs:[&_th]:p-4"
        >
          <thead>
            <tr className="font-display">
              <th scope="col" className="w-[30%]">
                Ocular
              </th>
              <th scope="col">{t('recipes.freeBadge')}</th>
              <th scope="col" className="text-amber bg-amber/5">
                Pro
              </th>
            </tr>
          </thead>
          <tbody>
            {messages['tiers.freeRows'].map(([label, free], i) => (
              <tr key={label} className="border-t border-hair">
                <th scope="row" className="font-semibold text-silver">
                  {label}
                </th>
                <td className="text-ink-muted">{free}</td>
                <td className="text-emerald-ink bg-amber/5">{messages['tiers.proRows'][i][1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="film-sprockets" aria-hidden="true" />
        <div
          className="grid grid-cols-2 px-1 font-mono font-bold text-[11px] leading-none tracking-[0.16em] text-amber"
          aria-hidden="true"
        >
          <span>▸ 01</span>
          <span>▸ 02</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="relative flex-1 basis-[240px] flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3 border-l-2 border-emerald bg-obsidian/72 backdrop-blur-sm text-ink text-[0.92rem] reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
          <span className="inline-flex items-center gap-2 font-mono font-bold text-[11px] leading-none tracking-[0.12em] uppercase text-emerald-ink whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" aria-hidden="true" />
            <b>{t('tiers.trialBadge')}</b>
          </span>
          <span className="text-ink-muted">{t('tiers.trialCopy')}</span>
        </div>
        <GetItButton className="shrink-0 w-full xs:w-auto" />
      </div>
      <a
        className="self-start inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[0.78rem] font-bold tracking-[0.08em] uppercase text-silver/85 no-underline hover:text-amber"
        href="/support/#faq-heading"
      >
        <span>{t('tiers.readFaq')}</span>
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
}
