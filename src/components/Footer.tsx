import { memo } from 'react'
import { cn, EULA_URL, SUPPORT_EMAIL } from '../config'
import { useI18n, SUPPORTED_LOCALES, LOCALE_META, localePath } from '../i18n'
export const Footer = memo(function Footer({ className }: { className?: string }) {
  const { locale, t } = useI18n()
  return (
    <footer
      className={cn(
        'relative z-2 snap-end bg-deep/95 border-t border-hair text-ink-subtle text-[0.86rem]',
        className,
      )}
    >
      <div className="max-w-[1180px] mx-auto px-(--gutter) pt-5 pb-4 flex flex-col gap-3.5 tablet:flex-row tablet:items-center tablet:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[0.74rem] tracking-[0.1em] uppercase text-silver/80">
            {t('footer.tagline')}
          </span>
          <small className="text-[0.76rem] leading-[1.45] text-ink-subtle">{t('footer.trademark')}</small>
        </div>
        <nav
          aria-label={t('a11y.footerNav')}
          className="flex flex-wrap gap-x-5 gap-y-0 font-mono text-[0.74rem] tracking-[0.08em] uppercase [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-[40px] [&_a]:text-ink-muted [&_a]:no-underline [&_a]:[overflow-wrap:anywhere] [&_a:hover]:text-silver"
        >
          <a href="/privacy/">{t('footer.privacyPolicy')}</a>
          <a href="/support/">{t('footer.support')}</a>
          <a href="/film/" hrefLang="en">
            {t('footer.looks')}
          </a>
          <a href="/alternatives/" hrefLang="en">
            {t('footer.compare')}
          </a>
          <a href="/faq/" lang="en">
            FAQ
          </a>
          <a href={EULA_URL} rel="noopener noreferrer">
            {t('footer.terms')}
          </a>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="normal-case tracking-[0.02em]">
            {SUPPORT_EMAIL}
          </a>
        </nav>
      </div>
      <nav
        aria-label={t('a11y.language')}
        className="max-w-[1180px] mx-auto px-(--gutter) pt-2.5 pb-4 border-t border-hair/60 flex flex-wrap gap-x-4 gap-y-1"
      >
        {SUPPORTED_LOCALES.map((code) => {
          const meta = LOCALE_META[code]
          return (
            <a
              key={code}
              href={localePath(code)}
              hrefLang={meta.hreflang}
              lang={meta.htmlLang}
              aria-current={code === locale ? 'page' : undefined}
              className={cn(
                'inline-flex items-center gap-1.5 text-[0.74rem] leading-[1.4] py-0.5 no-underline transition-colors duration-150',
                code === locale ? 'text-silver font-semibold' : 'text-ink-subtle hover:text-silver',
              )}
            >
              {code === locale && (
                <span className="w-1 h-1 rounded-full bg-amber shrink-0" aria-hidden="true" />
              )}
              <span>{meta.label}</span>
            </a>
          )
        })}
      </nav>
    </footer>
  )
})
