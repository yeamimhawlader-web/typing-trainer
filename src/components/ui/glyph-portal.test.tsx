/**
 * What the portal does about a face that is still loading.
 *
 * jsdom lays nothing out and draws nothing, so the few measurements the portal
 * reads before it will run are stood in for here: a width, a solid block of ink
 * for every letter, and a list of faces the page knows about.
 */

import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import GlyphPortal from './glyph-portal.tsx'

const ink = {
  canvas: { width: 0, height: 0 },
  measureText: (text: string) => ({
    width: text.length * 60,
    actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: text.length * 60,
    actualBoundingBoxAscent: 70,
    actualBoundingBoxDescent: 0,
  }),
  fillText: () => undefined,
  getImageData: (_x: number, _y: number, width: number, height: number) => ({
    data: new Uint8ClampedArray(width * height * 4).fill(255),
  }),
}

/** The page's faces: ours is here, and somebody else's "Inter" is on its way. */
const facesWithAnotherInterLoading = {
  check: (font: string) => !font.endsWith('"Inter"'),
  *[Symbol.iterator]() {
    yield { family: '"Inter Variable"', status: 'loaded' }
    yield { family: 'Inter', status: 'loading' }
  },
}

const FACE = '"Inter Variable", "Inter", Arial, sans-serif'

const still = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-gp-motion]')?.dataset.gpStill

beforeEach(() => {
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ink as never)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1200)
  Object.defineProperty(document, 'fonts', { configurable: true, value: facesWithAnotherInterLoading })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  Reflect.deleteProperty(document, 'fonts')
})

describe('a face still loading when the portal mounts', () => {
  it('does not stop the camera when the host has already waited for its own', async () => {
    // A browser extension with its own "Inter" on every page froze the opening.
    const { container } = render(<GlyphPortal word="HOVER" fontFamily={FACE} watchFrames={false} />)
    await waitFor(() => expect(still(container)).toBe(''))
  })

  it('holds the camera still when nobody has waited for it', async () => {
    const { container } = render(<GlyphPortal word="HOVER" fontFamily={FACE} />)
    await waitFor(() => expect(still(container)).toBe('font-pending'))
  })
})
