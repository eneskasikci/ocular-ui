import { OCULAR_CURATED_RECIPES, OCULAR_FILM_STOCKS } from '../generated/ocularSpec.ts'

/** Shared by the English pages and the App Store offer description. */
const starterSlots = ['R1', 'R2', 'R3']
const filmCount = OCULAR_FILM_STOCKS.length
const recipeCount = OCULAR_CURATED_RECIPES.curatedPresets.length
const starterRecipeCount = starterSlots.length
const proRecipeCount = recipeCount - starterRecipeCount

const free = `all ${filmCount} film looks, three starter recipes (Amber Street, Golden Skin and Silver Grain), slot C1, manual controls and 12 MP photos without a watermark.`
const billing = 'Weekly and annual subscriptions and a one-time Lifetime purchase are available. The annual plan includes a free trial for eligible accounts.'
const pro = `${proRecipeCount} more recipes for a total of ${recipeCount}, slots C2 to C7, RAW and ProRAW capture, the Darkroom, higher resolutions on supported devices, .cube LUT import, halation, monochrome filters, 65:24 framing and F1 to F4.`

export const PLANS = {
  filmCount,
  recipeCount,
  starterRecipeCount,
  proRecipeCount,
  free,
  freeSentence: free[0]!.toUpperCase() + free.slice(1),
  pro: pro + ' ' + billing,
  billing,
  summary: 'Ocular includes ' + free + ' Pro adds ' + pro + ' ' + billing,
  librarySummary: `${filmCount} free film looks, ${recipeCount} curated recipes (${starterRecipeCount} free, ${proRecipeCount} more on Pro), 7 custom slots (C1 free, C2 to C7 on Pro) and .cube LUT import (Pro)`,
  priceComparison: `Free with all ${filmCount} looks, ${starterRecipeCount} starter recipes, slot C1 and manual controls; Pro adds ${proRecipeCount} more recipes, RAW Darkroom, .cube LUTs and slots C2 to C7`,
  starterSlots,
}
