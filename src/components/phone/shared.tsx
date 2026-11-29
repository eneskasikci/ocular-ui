import type { CSSProperties } from 'react'
import { VIEWFINDER_SIZES, type PhotoAsset } from '../../data/photos'
import type { FramingGuideMode, PhoneRecipe } from '../../data/recipes'
import { useI18n, type MessageKey } from '../../i18n'

export const GLASS = 'bg-obsidian/96 backdrop-blur-xs reduced-transparency:bg-graphite'
const GUIDE_KEY: Record<FramingGuideMode, MessageKey> = { clean: 'phone.clear', ruleOfThirds: 'phone.grid', rangefinder: 'phone.range' }

export const GuideLabel = ({ mode }: { mode: FramingGuideMode }) => useI18n().t(GUIDE_KEY[mode])

export const PhotoPicture = ({ photo, sizes = VIEWFINDER_SIZES, className, style }: {
  photo: PhotoAsset; sizes?: string; className?: string; style?: CSSProperties
}) => (
  <picture>
    <source type="image/avif" srcSet={photo.avifSrcSet} sizes={sizes} />
    <img src={photo.src} srcSet={photo.webpSrcSet} sizes={sizes} alt="" className={className} style={{ objectPosition: photo.objectPosition, ...style }} decoding="async" draggable={false} />
  </picture>
)

export const TintOverlays = ({ recipe }: { recipe: PhoneRecipe }) =>
  (['shadowTint', 'highlightTint'] as const).map((k) => {
    const t = recipe[k]
    return t ? <div key={k} aria-hidden="true" className="absolute inset-0 pointer-events-none transition-opacity duration-240 ease-ocular motion-reduce:transition-none" style={{ background: t.background, mixBlendMode: t.blendMode, opacity: t.opacity }} /> : null
  })
