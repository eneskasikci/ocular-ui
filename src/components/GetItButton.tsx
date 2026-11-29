import * as m from 'motion/react-m'
import { APP_STORE_URL } from '../config'
import { useI18n } from '../i18n'
import { cn } from '../lib/cn'
import { SPRING_DETENT } from '../lib/motion'
import { AppleGlyph } from './AppleGlyph'

export function GetItButton({ variant, size, className }: { variant?: 'default' | 'compact'; size?: 'default' | 'compact'; className?: string }) {
  const { t } = useI18n()
  const compact = (size ?? variant) === 'compact'
  return (
    <m.a
      href={APP_STORE_URL}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_DETENT}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-amber text-obsidian border border-silver/18 no-underline font-body font-bold leading-none whitespace-nowrap cursor-pointer transition-[background-color,opacity] duration-180 ease-ocular hover:bg-[#f09447] active:opacity-90',
        compact ? 'min-h-10 px-[15px] text-[0.88rem] gap-2' : 'min-h-[52px] px-6 text-base gap-2.5',
        className,
      )}
    >
      <span className="inline-flex" aria-hidden="true"><AppleGlyph /></span>
      <span>{compact ? t('cta.getApp') : t('cta.downloadAppStore')}</span>
    </m.a>
  )
}
