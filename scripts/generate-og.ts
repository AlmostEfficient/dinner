import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Render the type-only social card on macOS. The resulting PNG ships with the app.
execFileSync('sips', ['-s', 'format', 'png', 'assets/og-source.svg', '--out', 'public/og.png'], {
  cwd: fileURLToPath(new URL('../', import.meta.url)),
})
