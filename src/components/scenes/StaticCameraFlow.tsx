import { useI18n } from '../../i18n'
import { HeroSlideshow } from '../HeroSlideshow'
import { CapturePanel } from '../panels/CapturePanel'
import { RawPanel } from '../panels/RawPanel'
import { RecipesPanel } from '../panels/RecipesPanel'
import { CameraPhone } from '../phone/CameraPhone'
import { ViewfinderCanvas } from '../phone/ViewfinderCanvas'
import { Privacy } from './Privacy'
import { HudLayoutSwitch, PhotoStepper } from './SimControls'
import { Tiers } from './Tiers'

const PANELS = [['recipes', RecipesPanel], ['capture', CapturePanel], ['raw', RawPanel]] as const

export function StaticCameraFlow() {
  const { t } = useI18n()
  return (
    <div className="phone-static-compact relative">
      <HeroSlideshow onExplore={() => document.getElementById('camera')?.scrollIntoView({ behavior: 'smooth' })} />
      <div className="camera-static max-w-[1160px] mx-auto px-[var(--gutter)] grid grid-cols-1 gap-[18px] deck:grid-cols-[minmax(308px,340px)_minmax(0,1.08fr)] deck:gap-x-[clamp(48px,6vw,96px)] deck:gap-y-0 deck:items-start">
        <aside id="camera" aria-label={t('a11y.interactiveViewfinder')} className="static-phone w-full max-w-[348px] mx-auto pt-7 pb-2 deck:col-1 deck:row-[1/4] deck:sticky deck:top-[calc(var(--header)+12px)] deck:min-h-[calc(100svh-var(--header)-24px)] deck:flex deck:flex-col deck:justify-center deck:py-0">
          <div className="flex flex-col items-center gap-3">
            <CameraPhone />
            <HudLayoutSwitch wide />
            <PhotoStepper wide />
          </div>
        </aside>
        {PANELS.map(([id, Panel]) => (
          <section key={id} id={id} aria-labelledby={`h-${id}-static`} className="w-full max-w-[520px] mx-auto flex flex-col justify-center gap-5 py-11 deck:max-w-none deck:mx-0 deck:col-2 deck:min-h-[84svh] deck:py-14">
            <div className="flex flex-col gap-2.5 deck:hidden [content-visibility:auto] [contain-intrinsic-size:auto_260px]">
              <ViewfinderCanvas compact showRawCompare={id === 'raw' ? undefined : false} />
            </div>
            <Panel headingId={`h-${id}-static`} />
          </section>
        ))}
      </div>
      <Tiers />
      <Privacy />
    </div>
  )
}
