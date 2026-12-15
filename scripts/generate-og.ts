import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Run on macOS with ImageMagick installed. The resulting PNG ships with the app.
const root = fileURLToPath(new URL('../', import.meta.url))
const temp = mkdtempSync('/tmp/codex-dinner-og-')
const base = join(temp, 'base.png')
try {
  execFileSync('sips', ['-s', 'format', 'png', 'assets/og-source.svg', '--out', base], { cwd: root })
  execFileSync('magick', [
    base, '(', 'assets/dinner.webp', '-resize', '1260x', ')',
    '-geometry', '-30+286', '-composite', '-strip', 'PNG24:public/og.png',
  ], { cwd: root })
} finally {
  rmSync(temp, { recursive: true })
}
