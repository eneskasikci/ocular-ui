import { useRef, useState, type ReactNode } from 'react'
import { ChevronsLeftRight, Maximize2, X } from 'lucide-react'
import { useI18n } from '../i18n'

function Zoom({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={t('a11y.enlarge') + ' · ' + label}
        className="absolute top-1 right-1 z-10 w-11 h-11 cursor-zoom-in grid place-items-center rounded-full bg-obsidian/85 text-silver border border-hair-strong hover:text-amber"
      >
        <Maximize2 size={17} />
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="m-auto bg-transparent text-silver backdrop:bg-black/90"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        {children}
        <button
          type="button"
          aria-label={t('a11y.close')}
          className="fixed top-3 right-3 w-11 h-11 grid place-items-center bg-obsidian border border-hair-strong rounded-full cursor-pointer"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </dialog>
    </>
  )
}

export function Capture({
  src,
  alt,
  width = 780,
  height = 1695,
}: {
  src: string
  alt: string
  width?: number
  height?: number
}) {
  return (
    <div className="relative w-full h-full">
      <img
        src={src}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain block"
      />
      <Zoom label={alt}>
        <img
          src={src}
          loading="lazy"
          alt={alt}
          className="max-w-[92vw] max-h-[88dvh] object-contain"
        />
      </Zoom>
    </div>
  )
}

export function HudComparison() {
  const { t } = useI18n()
  const [split, setSplit] = useState(50)
  const left = t('film.hudFreeLabel'),
    right = t('film.hudProLabel')
  const comparison = (
    <div className="relative w-full aspect-[1320/2868] overflow-hidden rounded-2xl">
      <img
        className="absolute inset-0 w-full h-full"
        loading="lazy"
        src="/captures/01-viewfinder.webp"
        alt={t('film.altHudPro')}
      />
      <img
        className="absolute inset-0 w-full h-full"
        loading="lazy"
        src="/captures/01-viewfinder-free.webp"
        alt={t('film.altHudFree')}
        style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 w-px bg-silver grid place-items-center"
        style={{ left: split + '%' }}
      >
        <ChevronsLeftRight className="absolute rounded-full p-1.5 w-9 h-9 text-obsidian bg-silver" />
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        onChange={(e) => setSplit(e.currentTarget.valueAsNumber)}
        aria-label={left + ' / ' + right}
        aria-valuetext={
          left + ' ' + split + '%, ' + right + ' ' + (100 - split) + '%'
        }
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y"
      />
    </div>
  )
  return (
    <figure className="m-0">
      <div className="relative mx-auto w-full max-w-[164px] focus-within:ring-2 ring-amber rounded-2xl">
        {comparison}
        <Zoom label={t('film.hudHeading')}>
          <div className="w-[min(88vw,39dvh)] focus-within:ring-2 ring-amber rounded-2xl">
            {comparison}
          </div>
        </Zoom>
      </div>
      <figcaption className="mt-2 text-center font-mono text-xs text-silver">
        {left} ↔ {right}
      </figcaption>
    </figure>
  )
}
