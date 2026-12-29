import { PLANS } from './plans.ts'
import { SITE_URL, SUPPORT_EMAIL } from '../config.ts'
import { absolute, ENGLISH, type Locale } from '../i18n/index.ts'
import type { Question } from './faq.ts'
import { FILMS } from './films.ts'

type Node = Record<string, unknown>

const ORGANIZATION = { '@id': `${SITE_URL}/#organization` }

export const breadcrumbs = (...trail: [name: string, path: string][]): Node => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(path!),
  })),
})

const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, '').replaceAll('&rarr;', '→').replaceAll('&amp;', '&')

export const faqPage = (questions: Question[]): Node => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(({ q, a, html }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: html ? plainText(a) : a },
  })),
})

export function homeGraph(locale: Locale): Node[] {
  const url = absolute(locale.path)
  const description = locale.messages['meta.description']
  const site = { '@type': 'WebSite', '@id': `${url}#website`, url, inLanguage: locale.lang, name: 'Ocular Camera' }
  const app = {
    '@type': ['MobileApplication', 'SoftwareApplication'],
    '@id': `${url}#app`,
    url,
    inLanguage: locale.lang,
    operatingSystem: 'iOS, iPadOS',
    applicationCategory: 'PhotographyApplication',
  }
  const offer = { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  if (locale !== ENGLISH) {
    return [
      { ...site, description },
      { ...app, name: 'Ocular Camera', description, offers: offer },
    ]
  }
  return [
    {
      '@type': 'Organization',
      ...ORGANIZATION,
      name: 'Ocular Camera',
      url,
      logo: absolute('/apple-touch-icon.png'),
      email: `mailto:${SUPPORT_EMAIL}`,
    },
    {
      ...site,
      alternateName: ['Ocular', 'Ocular Camera for iPhone', 'Ocular RAW & Film Camera'],
      description: 'Official website for Ocular Camera, a film-recipe and RAW rangefinder camera app for iPhone and iPad.',
      publisher: ORGANIZATION,
    },
    {
      ...app,
      name: 'Ocular Camera: RAW & Film',
      alternateName: 'Ocular',
      applicationSubCategory: 'Camera & RAW Photo Editor',
      author: ORGANIZATION,
      publisher: ORGANIZATION,
      description:
        'Ocular Camera is a film-recipe and RAW rangefinder camera app for iPhone and iPad. Preview 12 analog film looks live in the viewfinder before capture, customize film recipes (white balance Kelvin & Red/Blue shift, highlight/shadow tone curves, dynamic range DR100/DR200/DR400, 35mm film grain, and optical halation), shoot Bayer RAW (DNG) or Apple ProRAW, and non-destructively re-develop RAW photos in the built-in darkroom. Zero tracking and no account required.',
      featureList: [
        `12 live viewfinder analog film looks (${FILMS.map((film) => film.code).join(', ')})`,
        'Custom film recipes with Kelvin white balance, Red/Blue shift, highlight and shadow tone, and DR100/DR200/DR400, saved in slots C1-C7',
        '35mm film grain and red-orange highlight halation',
        'Bayer RAW (DNG) and Apple ProRAW capture with EXIF recipe metadata',
        'Non-destructive in-app Darkroom to re-develop any RAW photo with a different film recipe after capture',
        'Exposure compensation from -3 to +3 EV, prime focal lengths (13mm, 24mm, 28mm, 35mm, 50mm, 77mm), AF/AE lock, and 65:24 panoramic framing',
        '100% on-device processing with zero user accounts and zero tracking SDKs',
      ],
      offers: {
        ...offer,
        description:
          PLANS.summary,
      },
    },
  ]
}
