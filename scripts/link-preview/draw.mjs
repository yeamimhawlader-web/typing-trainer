/**
 * Draws public/link-preview.png from card.html, with the Chrome or Edge already
 * on this machine. Run it after changing the card:
 *
 *   node scripts/link-preview/draw.mjs
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

const browser = BROWSERS.find((path) => existsSync(path))
if (browser === undefined) throw new Error('No Chrome or Edge was found to draw with.')

const card = new URL('./card.html', import.meta.url).href
const picture = fileURLToPath(new URL('../../public/link-preview.png', import.meta.url))
// A profile of its own, thrown away after: never the one somebody browses with.
const profile = mkdtempSync(join(tmpdir(), 'link-preview-'))

try {
  execFileSync(browser, [
    '--headless=new',
    `--user-data-dir=${profile}`,
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=3000',
    `--screenshot=${picture}`,
    card,
  ], { stdio: 'ignore' })
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
