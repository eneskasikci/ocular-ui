import { defineConfig } from 'astro/config'
import { SITE_URL } from './src/config.ts'

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { assets: 'assets', inlineStylesheets: 'never' },
  // The Content-Security-Policy in public/_headers forbids inline scripts and data: fonts.
  vite: { build: { assetsInlineLimit: 0 } },
})
