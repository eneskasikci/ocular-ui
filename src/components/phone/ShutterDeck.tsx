import * as m from 'motion/react-m'
import { PHONE_RECIPE_MAP } from '../../data/recipes'
import type { CameraController } from '../../hooks/useCameraState'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/cn'
import { SPRING_DETENT } from '../../lib/motion'

interface Props {
  camera: CameraController
  onOpenRecipeMenu: () => void
}

/** Symmetric shutter deck: Roll (`ROLL`) + Camera Flip left, burgundy shutter center, knurled FILM dial + cap right. */
export function ShutterDeck({ camera, onOpenRecipeMenu }: Props) {
  const { t, format } = useI18n()
  const {
    photo,
    phoneRecipe,
    pinnedDialIds,
    isFrontCamera,
    isCapturing,
    stepPhoto,
    toggleCameraPosition,
    triggerShutter,
    cycleRecipe,
    selectDialRecipe,
  } = camera

  const dialRecipes = pinnedDialIds.map((id) => PHONE_RECIPE_MAP[id]).filter(Boolean)
  const filmIndex = Math.max(0, dialRecipes.findIndex((r) => r.id === phoneRecipe.id))
  const stepDegrees = dialRecipes.length > 0 ? 360 / dialRecipes.length : 360
  const dialAngle = -(filmIndex * stepDegrees)

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center pt-0.5 px-0.5">
      <div className="flex items-center gap-[5px]">
        <button
          type="button"
          className="relative w-[38px] h-[38px] p-0 rounded-[11px] overflow-hidden border-[1.5px] border-silver/36 bg-graphite cursor-pointer"
          onClick={() => stepPhoto(1)}
          aria-label={format(t.a11y.switchLocationPhoto, { name: photo.name })}
          title={t.a11y.switchSamplePhotoTitle}
        >
          <img
            src={photo.src}
            alt=""
            className="w-full h-full object-cover block"
            style={{ objectPosition: photo.objectPosition }}
          />
          <span className="absolute right-[3px] bottom-[3px] px-1 py-px rounded-[3px] bg-obsidian/75 font-mono font-extrabold text-[6.5px] leading-none text-silver uppercase">
            {t.phone.roll}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleCameraPosition}
          aria-label="Switch Camera"
          aria-pressed={isFrontCamera}
          title={isFrontCamera ? 'Front Camera' : 'Rear Camera'}
          className={cn(
            'w-[34px] h-[34px] rounded-full border flex items-center justify-center p-0 cursor-pointer transition-colors',
            isFrontCamera
              ? 'bg-amber/16 border-amber/72 text-amber'
              : 'bg-obsidian/68 border-silver/20 text-silver/90',
          )}
        >
          {/* SF Symbol `arrow.triangle.2.circlepath.camera` */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
            <path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" />
            <circle cx="12" cy="12" r="3" />
            <path d="m18 22-3-3 3-3" />
            <path d="m6 2 3 3-3 3" />
          </svg>
        </button>
      </div>

      <m.button
        type="button"
        className="shutter-outer relative w-[52px] h-[52px] p-0 rounded-full bg-obsidian/42 border-[2.5px] border-silver flex items-center justify-center shadow-[0_8px_16px_rgba(0,0,0,.52)] cursor-pointer"
        onClick={triggerShutter}
        whileTap={{ scale: 0.9 }}
        transition={SPRING_DETENT}
        aria-label={t.a11y.captureFrame}
      >
        {isCapturing && (
          <m.svg
            viewBox="0 0 52 52"
            className="absolute -inset-[2.5px] w-[52px] h-[52px] pointer-events-none"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.85, ease: 'linear', repeat: Infinity }}
            aria-hidden="true"
          >
            <circle
              cx="26"
              cy="26"
              r="24.5"
              fill="none"
              stroke="#e8832a"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="43 120"
            />
          </m.svg>
        )}
        <span
          className={cn(
            'shutter-inner w-10 h-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#a82842_0%,#7a1c2e_68%,#4a101d_100%)] border-[1.5px] border-silver/44 transition-[transform,opacity] duration-150',
            isCapturing && 'opacity-62 scale-[0.89]',
          )}
        />
      </m.button>

      {/* Right 1fr: Knurled Film Dial with upright counter-rotated labels + center FILM cap button */}
      <div className="flex justify-end">
        <div className="relative w-16 h-16">
          <button
            type="button"
            className="film-dial-btn w-full h-full p-0 border-0 bg-transparent rounded-full cursor-pointer block"
            onClick={cycleRecipe}
            aria-label={format(t.a11y.filmDialLabel, { name: phoneRecipe.name, code: phoneRecipe.slotCode })}
            title={t.a11y.rotateFilmDial}
          >
            <svg viewBox="0 0 86 86" className="w-full h-full block" aria-hidden="true">
              <defs>
                <radialGradient id="dial-face" cx="50%" cy="50%" r="50%">
                  <stop offset="55%" stopColor="#181a20" />
                  <stop offset="100%" stopColor="#0d0e12" />
                </radialGradient>
              </defs>
              <circle cx="43" cy="43" r="42" fill="rgba(17,18,21,0.96)" stroke="rgba(243,241,236,0.20)" strokeWidth="1" />
              <circle cx="43" cy="43" r="40" fill="none" stroke="rgba(243,241,236,0.22)" strokeWidth="3.5" strokeDasharray="1.8 3.43" />
              <circle cx="43" cy="43" r="38" fill="url(#dial-face)" stroke="rgba(243,241,236,0.16)" strokeWidth="1" />

              <m.g
                style={{ transformOrigin: '43px 43px' }}
                animate={{ rotate: dialAngle }}
                transition={SPRING_DETENT}
              >
                {dialRecipes.map((r, i) => {
                  const angleDeg = i * stepDegrees
                  const rad = (angleDeg * Math.PI) / 180
                  const x = 43 + 27.5 * Math.sin(rad)
                  const y = 43 - 27.5 * Math.cos(rad)
                  const active = r.id === phoneRecipe.id
                  return (
                    <text
                      key={r.id}
                      x={x}
                      y={y + 2.6}
                      textAnchor="middle"
                      transform={`rotate(${-dialAngle} ${x} ${y})`}
                      fill={active ? '#E8832A' : 'rgba(243,241,236,0.56)'}
                      fontFamily="ui-monospace, monospace"
                      fontSize={dialRecipes.length > 8 ? '7.2' : '8.0'}
                      fontWeight="800"
                      onClick={(e) => {
                        e.stopPropagation()
                        selectDialRecipe(r.id)
                      }}
                    >
                      {r.slotCode}
                    </text>
                  )
                })}
              </m.g>

              {/* Fixed 12 o'clock Amber index pip */}
              <rect x="40.5" y="1" width="5" height="7.5" rx="2.5" fill="#E8832A" />
            </svg>
          </button>

          {/* Center FILM cap button opens Left Typographic Recipe Side Menu */}
          <button
            type="button"
            onClick={onOpenRecipeMenu}
            aria-label="Open Film Recipe Menu"
            title="Film Recipe Menu"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[30px] h-[30px] rounded-full border border-silver/28 text-silver font-mono font-extrabold text-[6.8px] tracking-[0.06em] flex items-center justify-center p-0 cursor-pointer shadow-[0_3px_6px_rgba(0,0,0,.6)] hover:border-amber"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #2b2e36 0%, #14161b 85%)',
            }}
          >
            FILM
          </button>
        </div>
      </div>
    </div>
  )
}
