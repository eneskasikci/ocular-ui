export const SITE_URL = 'https://ocularcamera.com'
/** The app's name on the US App Store. */
export const APP_NAME = 'Ocular: Film Camera & Recipes'
export const APP_ID = '6838634493'
export const SUPPORT_EMAIL = 'support@ocularcamera.com'
export const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'

/** App Store link with an App Analytics campaign tag (40 characters at most). */
export const storeUrl = (campaign: string) =>
  `https://apps.apple.com/app/apple-store/id${APP_ID}?pt=129860012&ct=${campaign.slice(0, 40)}&mt=8`
