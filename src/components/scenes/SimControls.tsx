import { memo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as m from 'motion/react-m'
import { ToggleGroup } from 'radix-ui'
import { PHOTOS } from '../../data/photos'
import { selectPhoto, selectPhotoIndex, useCameraStore, type HudLayout } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { SPRING_DETENT } from '../../lib/motion'

const SHELL = 'inline-flex items-center gap-1.5 rounded-full bg-[#0f1014]/94 border border-hair shadow-[0_10px_28px_rgba(0,0,0,.32)] reduced-transparency:bg-graphite'

export const HudLayoutSwitch = memo(function HudLayoutSwitch({ wide = false }: { wide?: boolean }) {
  const { t } = useI18n()
  const layout = useCameraStore((s) => s.hudLayout)
  return (
    <div className={cn(SHELL, wide ? 'w-[min(100%,308px)] justify-between p-1 pl-3' : 'p-[3px] pl-2.5')}>
      <span className="font-mono font-bold text-[0.7rem] leading-none tracking-[0.1em] text-ink-subtle uppercase whitespace-nowrap">HUD</span>
      <ToggleGroup.Root
        type="single" value={layout} aria-label={t('a11y.phoneHudLayout')}
        onValueChange={(v) => { if (v) useCameraStore.getState().setHudLayout(v as HudLayout) }}
        className="relative grid grid-cols-2"
      >
        <m.span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full bg-amber/18 border border-amber/62" initial={false} animate={{ x: layout === 'pro' ? '100%' : '0%' }} transition={SPRING_DETENT} />
        {([['free', t('sim.free')], ['pro', 'Pro']] as const).map(([id, label]) => (
          <ToggleGroup.Item key={id} value={id} className={cn('relative z-1 px-2.5 border-0 rounded-full bg-transparent font-mono font-bold text-[0.72rem] leading-none tracking-[0.04em] text-ink-muted cursor-pointer whitespace-nowrap transition-colors duration-180 ease-ocular hover:text-silver data-[state=on]:text-amber', wide ? 'h-[38px] min-w-[68px]' : 'h-[34px] min-w-[52px]')}>
            {label}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  )
})

export const PhotoStepper = memo(function PhotoStepper({ wide = false }: { wide?: boolean }) {
  const { t } = useI18n()
  const photoIndex = useCameraStore(selectPhotoIndex)
  const photoName = useCameraStore((s) => selectPhoto(s).name)
  const stepPhoto = useCameraStore.getState().stepPhoto
  const btnCls = 'w-[34px] h-[34px] rounded-full border border-hair bg-graphite/78 text-silver inline-flex items-center justify-center cursor-pointer shrink-0 hover:border-amber hover:text-amber'
  return (
    <fieldset className={cn(SHELL, 'm-0 p-[3px]', wide && 'w-[min(100%,308px)] justify-between')} aria-label={wide ? t('a11y.switchSamplePhoto') : t('a11y.switchActivePhoto')}>
      <button type="button" className={btnCls} onClick={() => stepPhoto(-1)} aria-label={t('a11y.prevPhoto')}><ChevronLeft className="w-4 h-4" aria-hidden="true" /></button>
      <span className={cn('px-1.5 font-mono font-bold text-[0.72rem] leading-[1.1] tracking-[0.04em] text-ink-muted whitespace-nowrap overflow-hidden text-ellipsis', !wide && 'max-w-[170px]')}>
        <b className="text-amber">{String(photoIndex + 1).padStart(2, '0')}/{String(PHOTOS.length).padStart(2, '0')}</b>
        <span> {photoName}</span>
      </span>
      <button type="button" className={btnCls} onClick={() => stepPhoto(1)} aria-label={t('a11y.nextPhoto')}><ChevronRight className="w-4 h-4" aria-hidden="true" /></button>
    </fieldset>
  )
})
