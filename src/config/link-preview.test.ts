/**
 * The link preview, and the picture it points at.
 *
 * None of it can be seen from inside the application, and a wrong one fails
 * silently: the link is pasted, and the picture is simply not there.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { linkPreviewTags, PREVIEW_IMAGE, siteOrigin } from './link-preview.ts'

const fromRoot = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url))

describe('the link preview', () => {
  it('follows the address the site is served from', () => {
    expect(siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: 'hovertyping.com' })).toBe('https://hovertyping.com')
  })

  it('has an address to fall back on, for a build made anywhere else', () => {
    expect(siteOrigin({})).toMatch(/^https:\/\//)
    expect(siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: '' })).toMatch(/^https:\/\/./)
  })

  it('gives the picture a whole address, which is the only kind that is fetched', () => {
    const image = linkPreviewTags('https://hovertyping.com').find((tag) => tag['property'] === 'og:image')

    expect(image?.['content']).toBe('https://hovertyping.com/link-preview.png')
  })

  it('points at a picture that is there, and is the size it says', () => {
    const png = readFileSync(fromRoot(`public${PREVIEW_IMAGE.path}`))

    // A PNG's width and height are the two numbers after its first chunk's name.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([PREVIEW_IMAGE.width, PREVIEW_IMAGE.height])
    // Some chat apps give up on a picture much past this.
    expect(png.length).toBeLessThan(300_000)
  })

  it('says what the page itself says', () => {
    const html = readFileSync(fromRoot('index.html'), 'utf8')
    const said = linkPreviewTags('https://x.test').find((tag) => tag['property'] === 'og:description')?.['content'] ?? ''

    expect(said).not.toBe('')
    expect(html).toContain(said)
  })
})
