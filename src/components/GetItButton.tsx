import * as m from 'motion/react-m'
import { APP_STORE_URL } from '../config'
import { useI18n } from '../i18n'
import { cn } from '../lib/cn'
import { SPRING_DETENT } from '../lib/motion'
import { AppleGlyph } from './AppleGlyph'

export function GetItButton({ size = 'default', className }: { size?: 'default' | 'compact'; className?: string }) {
  const { t } = useI18n()
  const compact = size === 'compact'
  return (
    <m.a
      href={APP_STORE_URL}
      whileTap={{ scale: 0.98 }}
      transition={SPRING_DETENT}
      className={cn(
        'group inline-flex items-center justify-center rounded-full bg-silver text-obsidian border border-silver/80 no-underline font-body font-bold leading-none whitespace-nowrap cursor-pointer transition-[background-color,border-color,color,opacity] duration-180 ease-ocular hover:bg-white hover:border-amber active:opacity-90',
        compact ? 'min-h-10 px-4 text-[0.86rem] gap-2' : 'min-h-[50px] px-6 text-[0.98rem] gap-2.5',
        className,
      )}
    >
      <span className="inline-flex text-obsidian" aria-hidden="true">
        <AppleGlyph />
      </span>
      <span>{compact ? t('cta.getApp') : t('cta.downloadAppStore')}</span>
      <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />
    </m.a>
  )
}
