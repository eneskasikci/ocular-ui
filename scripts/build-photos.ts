// Builds public/photos/ from the local originals in photos-src/. Needs macOS sips, cwebp and avifenc
// (brew install webp libavif). Existing files are rebuilt only when their original is newer.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PHOTOS, photoUrl, type PhotoSlug } from '../src/data/photos.ts'

const root = join(import.meta.dirname, '..')
const temp = mkdtempSync(join(tmpdir(), 'ocular-photos-'))
const run = (command: string, ...args: string[]) => execFileSync(command, args, { stdio: 'pipe' })
const fresh = (output: string, source: string) =>
  existsSync(output) && statSync(output).mtimeMs >= statSync(source).mtimeMs

try {
  mkdirSync(join(root, 'public/photos'), { recursive: true })
  cpSync(join(root, 'photos-src/film'), join(root, 'public/photos/film'), { recursive: true })
  cpSync(join(root, 'photos-src/recipes'), join(root, 'public/photos/recipes'), { recursive: true })
  for (const [slug, widths] of Object.entries(PHOTOS)) {
    const source = join(root, 'photos-src', `${slug}.jpeg`)
    for (const width of widths) {
      const [webp, avif] = (['webp', 'avif'] as const).map((format) =>
        join(root, 'public', photoUrl(slug as PhotoSlug, width, format)),
      ) as [string, string]
      if (fresh(webp, source) && fresh(avif, source)) continue
      // Both encoders drop the EXIF and GPS data of the original.
      const png = join(temp, 'photo.png')
      run('sips', '-s', 'format', 'png', '--resampleWidth', String(width), source, '--out', png)
      run('cwebp', '-quiet', '-q', '80', '-metadata', 'none', png, '-o', webp)
      run('avifenc', '-q', '60', '-s', '6', '--ignore-exif', '--ignore-xmp', png, avif)
      console.log(`${slug} ${width}`)
    }
  }
} finally {
  rmSync(temp, { recursive: true })
}
