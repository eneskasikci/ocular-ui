import { memo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as m from 'motion/react-m'
import { ToggleGroup } from 'radix-ui'
import { PHOTOS } from '../../data/photos'
import { selectPhoto, selectPhotoIndex, useCameraStore, type HudLayout } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { SPRING_DETENT } from '../../lib/motion'

const STEP_BTN =
  'ocular-key w-[34px] h-[34px] rounded-full text-silver inline-flex items-center justify-center cursor-pointer shrink-0 hover:text-amber'

export const HudLayoutSwitch = memo(function HudLayoutSwitch({ wide = false }: { wide?: boolean }) {
  const { t } = useI18n()
  const layout = useCameraStore((s) => s.hudLayout)
  return (
    <div className={cn('ocular-well inline-flex items-center gap-2 rounded-full', wide ? 'w-[min(100%,308px)] justify-between p-1 pl-3.5' : 'p-1 pl-3')}>
      <span className="font-mono font-bold text-[0.68rem] leading-none tracking-[0.12em] text-ink-subtle uppercase whitespace-nowrap">HUD</span>
      <ToggleGroup.Root
        type="single"
        value={layout}
        aria-label={t('a11y.phoneHudLayout')}
        onValueChange={(v) => { if (v) useCameraStore.getState().setHudLayout(v as HudLayout) }}
        className="relative grid grid-cols-2"
      >
        <m.span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full',
            layout === 'pro' ? 'ocular-cap-amber' : 'ocular-cap',
          )}
          initial={false}
          animate={{ x: layout === 'pro' ? '100%' : '0%' }}
          transition={SPRING_DETENT}
        />
        {([['free', t('sim.free')], ['pro', 'Pro']] as const).map(([id, label]) => (
          <ToggleGroup.Item
            key={id}
            value={id}
            className={cn(
              'relative z-1 inline-flex items-center justify-center gap-1.5 px-3 border-0 rounded-full bg-transparent font-mono font-bold text-[0.72rem] leading-none tracking-[0.06em] uppercase text-ink-subtle cursor-pointer whitespace-nowrap transition-colors duration-180 ease-ocular hover:text-silver data-[state=on]:text-silver',
              id === 'pro' && 'data-[state=on]:text-amber',
              wide ? 'h-[36px] min-w-[74px]' : 'h-[32px] min-w-[58px]',
            )}
          >
            {id === 'pro' && layout === 'pro' && <span className="w-1.5 h-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />}
            <span>{label}</span>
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
  const { stepPhoto } = useCameraStore.getState()
  return (
    <fieldset
      className={cn(
        'ocular-well inline-flex items-center justify-between gap-1.5 rounded-full m-0 p-1',
        wide ? 'w-[min(100%,308px)]' : 'w-[282px]',
      )}
      aria-label={wide ? t('a11y.switchSamplePhoto') : t('a11y.switchActivePhoto')}
    >
      <button type="button" className={STEP_BTN} onClick={() => stepPhoto(-1)} aria-label={t('a11y.prevPhoto')}>
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <span className="flex-1 min-w-0 px-1 inline-flex items-center justify-center gap-1.5 font-mono font-bold text-[0.71rem] leading-[1.1] tracking-[0.06em] uppercase text-silver/90 whitespace-nowrap overflow-hidden">
        <b className="text-amber tabular-nums shrink-0">{String(photoIndex + 1).padStart(2, '0')}/{String(PHOTOS.length).padStart(2, '0')}</b>
        <span className="text-silver/35 shrink-0" aria-hidden="true">·</span>
        <span className="truncate">{photoName}</span>
      </span>
      <button type="button" className={STEP_BTN} onClick={() => stepPhoto(1)} aria-label={t('a11y.nextPhoto')}>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </fieldset>
  )
})
