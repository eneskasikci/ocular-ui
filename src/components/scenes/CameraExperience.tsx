import { DesktopDeck } from './DesktopDeck'
import { StaticCameraFlow } from './StaticCameraFlow'

export function CameraExperience({ isDesktop, step, goToStep }: { isDesktop: boolean; step: number; goToStep: (target: number) => void }) {
  return isDesktop ? <DesktopDeck step={step} goToStep={goToStep} /> : <StaticCameraFlow />
}
