import type { CSSProperties } from 'react'
import { VIEWFINDER_SIZES, type PhotoAsset } from '../../data/photos'
import type { PhoneRecipe } from '../../data/recipes'

export const GLASS = 'bg-obsidian/96 backdrop-blur-xs reduced-transparency:bg-graphite'

export function PhotoPicture({ photo, sizes = VIEWFINDER_SIZES, className, style }: {
  photo: PhotoAsset; sizes?: string; className?: string; style?: CSSProperties
}) {
  return (
    <picture>
      <source type="image/avif" srcSet={photo.avifSrcSet} sizes={sizes} />
      <img src={photo.src} srcSet={photo.webpSrcSet} sizes={sizes} alt="" className={className} style={{ objectPosition: photo.objectPosition, ...style }} decoding="async" draggable={false} />
    </picture>
  )
}

export function TintOverlays({ recipe }: { recipe: PhoneRecipe }) {
  return (['shadowTint', 'highlightTint'] as const).map((k) => {
    const tint = recipe[k]
    return tint ? <div key={k} aria-hidden="true" className="absolute inset-0 pointer-events-none transition-opacity duration-240 ease-ocular motion-reduce:transition-none" style={{ background: tint.background, mixBlendMode: tint.blendMode, opacity: tint.opacity }} /> : null
  })
}
