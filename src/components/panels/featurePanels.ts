import { CapturePanel } from './CapturePanel'
import { RawPanel } from './RawPanel'
import { RecipesPanel } from './RecipesPanel'

/** The three feature panels in page order; the desktop deck and the static flow both render from this table. */
export const FEATURE_PANELS = { recipes: RecipesPanel, capture: CapturePanel, raw: RawPanel }
export type FeatureKey = keyof typeof FEATURE_PANELS
