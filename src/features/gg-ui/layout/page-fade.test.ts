import { describe, expect, it, vi } from 'vitest'

import { fadeInPage, fadesBetween, PAGE_FADE_MS } from './page-fade.ts'

describe('which moves between pages fade', () => {
  it('fades between different pages', () => {
    expect(fadesBetween('/gg', '/statistics', false)).toBe(true)
    expect(fadesBetween('/history', '/settings', false)).toBe(true)
    expect(fadesBetween('/statistics', '/gg/drill/th', false)).toBe(true)
    expect(fadesBetween('/', '/gg', false)).toBe(true)
  })

  it('leaves the typing screens the mode selector moves between to their own motion', () => {
    expect(fadesBetween('/gg', '/gg/hover', false)).toBe(false)
    expect(fadesBetween('/gg', '/gg/quotes', false)).toBe(false)
    expect(fadesBetween('/gg/hover', '/gg/syllables', false)).toBe(false)
    expect(fadesBetween('/gg/syllables', '/gg', false)).toBe(false)
    expect(fadesBetween('/gg/hover', '/gg/hover/nuggets', false)).toBe(false)
  })

  it('has nothing to fade from a page into itself', () => {
    expect(fadesBetween('/statistics', '/statistics', false)).toBe(false)
    expect(fadesBetween('/statistics/', '/statistics', false)).toBe(false)
  })

  it('cuts for anyone who has asked for less motion', () => {
    expect(fadesBetween('/gg', '/statistics', true)).toBe(false)
  })
})

describe('the fade itself', () => {
  it('fades the page in, quickly, by opacity alone', () => {
    const animate = vi.fn()
    fadeInPage({ animate } as unknown as Element)
    expect(animate).toHaveBeenCalledWith([{ opacity: 0 }, { opacity: 1 }], { duration: PAGE_FADE_MS, easing: 'ease-out' })
    expect(PAGE_FADE_MS).toBeLessThanOrEqual(200)
  })

  it('does nothing where there is no element or no Web Animations', () => {
    expect(() => fadeInPage(null)).not.toThrow()
    expect(() => fadeInPage({} as Element)).not.toThrow()
  })
})
