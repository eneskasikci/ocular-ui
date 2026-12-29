import { PLANS } from './plans.ts'
export interface Question {
  q: string
  /** Plain text, or trusted HTML when `html` is set. */
  a: string
  html?: boolean
}

export const FAQ: Question[] = [
  { q: 'What is the best film camera app for iPhone?', a: `It depends on whether you want a live film look or an editor. Ocular Camera previews ${PLANS.filmCount} free film looks, ${PLANS.recipeCount} curated recipes and custom .cube LUTs (Pro) live in the viewfinder, puts manual controls on one ring below the frame, and lets you shoot and re-develop RAW and Apple ProRAW.` },
  { q: 'What is a film recipe camera app?', a: `A film recipe app combines a base look with white balance, tone curve, dynamic range, grain and halation, and applies it while you shoot. Ocular includes ${PLANS.recipeCount} curated recipes (${PLANS.starterRecipeCount} starter recipes free, ${PLANS.proRecipeCount} more on Pro) and seven custom slots (C1 free, C2 to C7 on Pro).` },
  { q: 'Does Ocular Camera shoot RAW and Apple ProRAW?', a: 'Yes, with Ocular Pro on supported devices. It captures Bayer RAW (DNG) and Apple ProRAW, optionally paired with a developed HEIF or JPEG, and stores the active recipe in EXIF metadata.' },
  { q: 'Can I change the film look after taking a RAW photo?', a: 'Yes, with Ocular Pro. Open a RAW capture in RAW Darkroom, press and hold the photo (or tap Compare original in the Darkroom menu) to check the original, pick another film look, curated recipe or .cube LUT under Re-develop, or switch to Tune for all 14 parameters. The original RAW stays untouched.' },
  { q: 'Can I import my own .cube LUTs?', a: 'Yes, with Ocular Pro. Import .cube LUT files to preview and shoot with them live in the viewfinder or apply them in RAW Darkroom.' },
  { q: 'How do I share or import film recipes?', a: 'Share any saved recipe as a QR card or link. You can import a recipe from a friend into custom slot C1 for free, or into slots C1 to C7 with Ocular Pro. Optional iCloud sync keeps custom slots synced across your Apple devices.' },
  { q: 'Can I apply a film look to photos already in my library?', a: 'Yes. Import any photo from your Apple Photos library inside Ocular and apply a film look or recipe with Edit look, saving a new copy without changing the original.' },
  { q: 'Does Ocular have manual focus, focus peaking and Simple mode?', a: 'Yes. Switch between Simple and Manual camera layouts in one tap. Manual controls sit on an opaque deck below the frame with one ring for shutter, ISO, exposure compensation and white balance, plus manual focus with live focus peaking and AF/AE lock. All manual controls are free, and Pro adds Yellow, Red or White peaking color options.' },
  { q: 'Does Ocular Camera need an account?', a: 'No. There are no accounts, no Ocular servers, no analytics and no tracking SDKs. Photos are processed on your device and saved to Apple Photos. Optional iCloud recipe sync uses your own iCloud, and location tagging is off by default.' },
  { q: 'Is Ocular Camera free?', a: PLANS.summary },
  { q: 'Which iPhone camera apps let me preview film grain live?', a: 'Ocular Camera previews film grain (Off, Weak or Strong in small or large size), halation (Pro) and custom .cube LUTs (Pro) live in the viewfinder at 60fps before capture.' },
  { q: 'How do I get a film look on iPhone without editing?', a: `Use a camera that applies the look at capture. In Ocular, pick one of ${PLANS.filmCount} free film looks or ${PLANS.recipeCount} curated recipes from the live film drawer, frame, and shoot. With Ocular Pro you can also keep the RAW file and change the look later in Darkroom.` },
  { q: 'What focal lengths and aspect ratios does Ocular support?', a: 'Prime-style focal lengths of 13, 24, 28, 35, 50 and 77mm (device dependent), and aspect ratios of 3:2, 4:3, 1:1, 16:9 and 65:24 panoramic (Pro).' },
  { q: 'What are the film look codes like STD, CC and AC?', a: 'They are rangefinder-style HUD codes for the 12 looks: STD, CC, AC, CN, NN, RA, ET, VV, AS, PNH, PNS and SEP. Each look has its own page on this site.' },
  { q: 'Does Ocular work on iPad?', a: 'Yes. Ocular runs natively on iPhone and iPad, with a dedicated tablet control deck beside the viewfinder and side-by-side Darkroom controls on landscape iPad.' },
  { q: 'What happens to my recipes if I stop paying for Ocular Pro?', a: 'Nothing is deleted. Slot C1 stays ready to edit and shoot on the free tier, and slots C2 to C7 stay on your device for viewing and sharing and unlock for shooting and editing again if you resubscribe.' },
  { q: 'Is Ocular Camera private?', a: 'Yes. It has no accounts, no analytics and no tracking SDKs, and photos are processed on-device. Optional iCloud recipe sync uses your own iCloud, and location tagging is opt-in. Read the privacy policy for details.' },
  { q: 'How do I restore my Ocular Pro purchase?', a: 'Open Settings, then Membership, and tap Restore purchases (or tap Restore purchases on the Ocular Pro offer screen) while signed into the same Apple Account used for the original purchase.' },
]
