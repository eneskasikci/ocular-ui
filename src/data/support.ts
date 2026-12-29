import { EULA_URL } from '../config.ts'
import type { Question } from './faq.ts'
import { FILMS } from './films.ts'
import { PLANS } from './plans.ts'

const codes = FILMS.map((film) => `<code>${film.code}</code>`).join(', ')

export const SUPPORT: Question[] = (
  [
    [
      'How do custom film recipes work in Ocular Camera?',
      `Ocular includes all ${PLANS.filmCount} free analog film looks identified by standard 2 to 3 letter HUD codes (${codes}), plus ${PLANS.recipeCount} curated recipes (${PLANS.starterRecipeCount} starter recipes free). In the recipe editor, pair any base look with custom Kelvin white balance, Red/Blue shift, highlight and shadow tone curves, dynamic range modes (<code>DR100</code>, <code>DR200</code>, <code>DR400</code>), 35mm film grain and halation, and save them to custom slots <strong>C1 to C7</strong> (C1 free). Share or import recipes as QR cards or links, and import custom <code>.cube</code> LUTs with Ocular Pro.`,
    ],
    [
      'Can I shoot RAW or Apple ProRAW and re-develop with a different film recipe later?',
      `Yes. Ocular Pro captures Bayer RAW (DNG) and Apple ProRAW while saving your active film recipe in EXIF metadata. Open any RAW capture in Ocular's RAW Darkroom, press and hold the photo (or tap <strong>Compare original</strong> in the Darkroom menu) to compare against the original, switch to another film look, curated recipe or <code>.cube</code> LUT under <strong>Re-develop</strong>, or tune all 14 parameters under <strong>Tune</strong>.`,
    ],
    [
      'How do I restore my Ocular Pro purchase or Lifetime unlock?',
      `Open Ocular and go to <strong>Settings &rarr; Membership &rarr; Restore purchases</strong> (or tap <strong>Restore purchases</strong> on the Ocular Pro offer screen). Make sure your device is signed into the same Apple Account used for the original purchase.`,
    ],
    [
      'How do I manage or cancel my subscription or free trial?',
      `Subscriptions and free trials are managed by Apple. Open <strong>Settings &rarr; Membership &rarr; Manage</strong> inside Ocular, or open <strong>iOS Settings &rarr; [Your Name] &rarr; Subscriptions &rarr; Ocular</strong> to switch plans or cancel at least 24 hours before renewal.`,
    ],
    [
      'What happens to my custom recipes if Ocular Pro ends?',
      `Your saved recipes are never deleted. Custom slot <strong>C1</strong> stays ready to edit and shoot on the Free tier, and slots <strong>C2 to C7</strong> stay on your device for viewing and sharing and unlock for shooting and editing again if you re-subscribe.`,
    ],
    [
      'How do I update Camera or Photo Library permissions?',
      `Open <strong>iOS Settings &rarr; Ocular</strong> to enable Camera or Photo Library access. Full Photo Library access allows Ocular to save shots, show recent captures, and re-develop RAW photos in the darkroom.`,
    ],
    [
      'Where are my photos stored, and do I need an account?',
      `Ocular does not use user accounts. Captured JPEG, HEIF, and RAW/DNG photos are saved directly to your Apple Photos library on your device. Optional iCloud recipe sync uses your own iCloud.`,
    ],
    [
      'Where can I read the Privacy Policy and Terms of Use?',
      `Read the <a href="/privacy/">Ocular Privacy Policy</a> or review Apple's <a href="${EULA_URL}">Standard Licensed Application End User License Agreement (EULA)</a>.`,
    ],
  ] as const
).map(([q, a]) => ({ q, a, html: true }))
