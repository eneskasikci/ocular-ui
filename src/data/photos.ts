/**
 * Full-bleed photos and the widths built for each one. The files are personal and stay out of git:
 * `npm run photos` builds public/photos/ from photos-src/.
 */
export const PHOTOS = {
  'autumn-canal-reflection': [640, 960],
  'blue-hour-street-corner': [640],
  'ferry-window-skyline': [640, 768],
  'rainy-night-neon-street': [640, 960],
  'twilight-promenade-halation': [640, 768],
  'waterfront-sunset-brick': [640, 960],
} as const satisfies Record<string, readonly number[]>

export type PhotoSlug = keyof typeof PHOTOS

export const photoUrl = (slug: PhotoSlug, width: number, format: 'avif' | 'webp') =>
  `/photos/${slug}-${width}.${format}`
