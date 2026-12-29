import { OCULAR_FILM_STOCKS } from '../generated/ocularSpec.ts'

export interface Film {
  /** HUD code and display name come from the app's FilmSimulation.swift. */
  code: string
  name: string
  slug: string
  /** Label colors, from the app's FilmLabelPalette.swift. */
  paper: string
  print: string
  summary: string
  angle: string
  best: string[]
  recipe: { wb: string; highlights: string; shadows: string; range: string; grain: string; halation: string }
}

const CONTENT: Omit<Film, 'name'>[] = [
  {
    code: 'STD',
    slug: 'standard',
    paper: '#bad8bb',
    print: '#163a2c',
    summary: 'Balanced true-to-life color and natural skin tones.',
    angle: 'The clean starting point. Use it when you want a photo that looks like what you saw, then add grain or tone only if the scene asks for it.',
    best: ['everyday snapshots', 'travel photos', 'a neutral base for your own recipe'],
    recipe: { wb: 'Auto', highlights: '0', shadows: '0', range: 'DR100', grain: 'Off', halation: 'Off' },
  },
  {
    code: 'CC',
    slug: 'calm-chrome',
    paper: '#dfdfcb',
    print: '#162e32',
    summary: 'Muted documentary chrome with deep shadows and restrained warm highlights.',
    angle: 'A quiet, low-saturation look with firm shadows. It keeps skies and brick from shouting, which suits documentary frames.',
    best: ['street and documentary work', 'overcast city light', 'architecture'],
    recipe: { wb: 'Daylight', highlights: '−1', shadows: '+1', range: 'DR200', grain: 'Weak', halation: 'Off' },
  },
  {
    code: 'AC',
    slug: 'ash-charcoal',
    paper: '#eae9df',
    print: '#141415',
    summary: 'Fine silver-halide monochrome with rich tonal separation.',
    angle: 'A monochrome look built on tonal separation instead of a flat desaturation. Pair it with strong grain for a classic 35mm feel.',
    best: ['black and white street photography', 'high-contrast light', 'portraits with texture'],
    recipe: { wb: 'Auto', highlights: '−1', shadows: '+2', range: 'DR200', grain: 'Strong', halation: 'Off' },
  },
  {
    code: 'CN',
    slug: 'color-negative',
    paper: '#f2cc69',
    print: '#3d2420',
    summary: 'Nostalgic color negative contrast with cool teal shadows and warm punchy highlights.',
    angle: 'Teal shadows against warm highlights give the split-tone feel of a consumer color negative roll.',
    best: ['nostalgic snapshots', 'daylight street scenes', 'travel and friends'],
    recipe: { wb: 'Daylight', highlights: '+1', shadows: '0', range: 'DR200', grain: 'Weak', halation: 'Weak' },
  },
  {
    code: 'NN',
    slug: 'nouveau-negative',
    paper: '#f2bd82',
    print: '#3b1d1c',
    summary: 'Amber highlights and deep cinema-grade shadows for golden-hour and night street photography.',
    angle: 'Made for mixed artificial light. Pair it with halation so bright signs bloom a warm red-orange edge, as on high-speed film.',
    best: ['golden hour', 'night street scenes', 'neon and tungsten light'],
    recipe: { wb: 'Tungsten', highlights: '−1', shadows: '+1', range: 'DR400', grain: 'Strong', halation: 'Strong' },
  },
  {
    code: 'RA',
    slug: 'realistic-ambient',
    paper: '#93bdb5',
    print: '#0e3033',
    summary: 'High-fidelity natural color with subtle analog roll-off.',
    angle: 'Keeps color honest but rolls highlights off gently, so window light and lamps look filmic without a strong cast.',
    best: ['available-light interiors', 'food and lifestyle', 'natural color with soft highlights'],
    recipe: { wb: 'Auto', highlights: '−1', shadows: '0', range: 'DR200', grain: 'Weak', halation: 'Off' },
  },
  {
    code: 'ET',
    slug: 'ethereal-tone',
    paper: '#bec2d5',
    print: '#1a233d',
    summary: 'Soft cinema latitude with understated saturation and gentle highlight retention.',
    angle: 'Wide latitude and muted color make high-contrast scenes feel calm. Lower the highlight tone to keep bright skies intact.',
    best: ['moody portraits', 'soft window light', 'quiet landscapes'],
    recipe: { wb: 'Shade', highlights: '−2', shadows: '+1', range: 'DR400', grain: 'Weak', halation: 'Weak' },
  },
  {
    code: 'VV',
    slug: 'vivid-valley',
    paper: '#f5d89a',
    print: '#452827',
    summary: 'Deep landscape saturation and vibrant color separation.',
    angle: 'Strong color separation for greens, blues and reds. Use DR200 to hold bright sky next to saturated foreground.',
    best: ['landscapes', 'autumn foliage', 'travel scenery'],
    recipe: { wb: 'Daylight', highlights: '0', shadows: '+1', range: 'DR200', grain: 'Off', halation: 'Off' },
  },
  {
    code: 'AS',
    slug: 'airy-soft',
    paper: '#ecd4d0',
    print: '#602231',
    summary: 'Luminous, gentle contrast tailored for portraits and bright daylight.',
    angle: 'Low contrast and open shadows flatter skin and bright scenes. Light halation adds a soft glow around highlights.',
    best: ['bright daylight portraits', 'beach and snow scenes', 'light, airy interiors'],
    recipe: { wb: 'Daylight', highlights: '−1', shadows: '−1', range: 'DR100', grain: 'Weak', halation: 'Weak' },
  },
  {
    code: 'PNH',
    slug: 'portrait-neutral-high',
    paper: '#99b1cd',
    print: '#11263b',
    summary: 'Crisp studio and street portrait rendering with structured shadow contrast.',
    angle: 'Neutral color with firmer shadow contrast, so faces keep shape in direct light.',
    best: ['street portraits', 'studio-style headshots', 'defined faces in strong light'],
    recipe: { wb: 'Auto', highlights: '0', shadows: '+2', range: 'DR100', grain: 'Off', halation: 'Off' },
  },
  {
    code: 'PNS',
    slug: 'portrait-neutral-standard',
    paper: '#cdd5d4',
    print: '#1c3538',
    summary: 'Smooth, neutral portrait graduation with forgiving skin tone latitude.',
    angle: 'The gentler portrait option. Smooth tonal steps make it forgiving when skin tones vary across a frame.',
    best: ['everyday portraits', 'mixed-skin-tone groups', 'soft indoor light'],
    recipe: { wb: 'Auto', highlights: '−1', shadows: '0', range: 'DR200', grain: 'Off', halation: 'Off' },
  },
  {
    code: 'SEP',
    slug: 'sepia-warm',
    paper: '#d9bd91',
    print: '#442617',
    summary: 'Archival silver-gelatin warm darkroom print aesthetic.',
    angle: 'A warm monochrome that reads like an archival darkroom print rather than a filter tint.',
    best: ['vintage-style portraits', 'old buildings and textures', 'warm monochrome'],
    recipe: { wb: 'Tungsten', highlights: '−1', shadows: '+1', range: 'DR200', grain: 'Strong', halation: 'Off' },
  },
]

export const FILMS: Film[] = OCULAR_FILM_STOCKS.map(({ code, name }) => {
  const content = CONTENT.find((film) => film.code === code)
  if (!content) throw new Error(`src/data/films.ts has no content for the film ${code} (${name})`)
  return { ...content, name }
})

export const filmBySlug = (slug: string) => {
  const film = FILMS.find((f) => f.slug === slug)
  if (!film) throw new Error(`Unknown film: ${slug}`)
  return film
}

export const filmPath = (film: Film) => `/film/${film.slug}/`
export const filmPhoto = (film: Film) => `/photos/film/${film.slug}.webp`
