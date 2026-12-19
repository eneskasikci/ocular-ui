import { useI18n } from '../i18n'
import { GetItButton, CornerBrackets, MeniscusMark } from './Chrome'
export function PrivacyStage() {
  const { t, messages } = useI18n()
  return (
    <div className="privacy-stage relative z-1 flex flex-col items-center text-center gap-4 max-w-[680px] px-6 py-10 xs:px-14 xs:py-12">
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full -z-1 overflow-visible opacity-90 reduced-transparency:opacity-35"
        viewBox="0 0 680 460"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="privacy-optical-well" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#08090B" stopOpacity="0.62" />
            <stop offset="68%" stopColor="#08090B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="340" cy="230" rx="330" ry="220" fill="url(#privacy-optical-well)" />
        <path
          d="M 150 68 A 225 225 0 0 0 150 392 M 530 68 A 225 225 0 0 1 530 392"
          fill="none"
          stroke="rgba(243,241,236,0.16)"
          strokeWidth="1"
          strokeDasharray="2 7"
        />
        <circle cx="340" cy="230" r="184" fill="none" stroke="rgba(243,241,236,0.08)" strokeWidth="1" />
        <line x1="340" y1="24" x2="340" y2="38" stroke="#E8832A" strokeWidth="1.5" />
        <path
          d="M 340 422 V 436 M 48 230 H 68 M 612 230 H 632"
          stroke="rgba(243,241,236,0.3)"
          strokeWidth="1"
        />
      </svg>
      <CornerBrackets className="w-6 h-6 border-silver/55" />
      <h2
        id="h-download"
        className="font-display font-bold text-[clamp(2rem,5.4vw,3.3rem)] leading-[0.96] tracking-(--display-tracking) text-silver max-w-[16ch] [overflow-wrap:break-word] [text-shadow:0_4px_28px_rgba(0,0,0,0.5)]"
      >
        {t('privacy.heading')}
      </h2>
      <p className="text-[clamp(1rem,2.1vw,1.1rem)] leading-[1.5] text-ink-muted max-w-[38ch] m-0 tracking-[-0.01em]">
        {t('privacy.lede')}
      </p>
      <div className="relative w-full border-y border-silver/18 bg-obsidian/48 backdrop-blur-sm reduced-transparency:bg-obsidian reduced-transparency:backdrop-blur-none">
        <ul
          className="relative z-1 py-3 px-4 flex flex-wrap justify-center gap-x-5 gap-y-2 list-none m-0 font-mono font-bold text-[0.72rem] leading-none tracking-[0.12em] uppercase text-silver/92"
          aria-label={t('a11y.privacyGuarantees')}
        >
          {messages['privacy.chips'].map((chip) => (
            <li key={chip} className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" aria-hidden="true" />
              <span>{chip}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-1.5 flex flex-col items-center gap-3">
        <GetItButton />
        <MeniscusMark className="w-6 h-6 opacity-80" />
      </div>
      <p className="m-0 font-mono font-medium text-[0.74rem] leading-[1.5] tracking-[0.08em] uppercase text-ink-subtle">
        {t('privacy.subline')}
      </p>
      <a
        className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[0.76rem] font-bold tracking-[0.08em] uppercase text-silver/85 no-underline hover:text-amber"
        href="/privacy/"
      >
        <span>{t('privacy.readPolicy')}</span>
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
}
