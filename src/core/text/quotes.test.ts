/**
 * The quotes themselves, and how they are dealt.
 *
 * That each is word for word what the book says was checked against the books
 * when it was added; what can be checked here is that all of them can be typed
 * to the end, and that each says where it is from.
 */

import { describe, expect, it } from 'vitest'

import { cleanPassage } from '@core/library/text.ts'
import { QUOTE_LENGTHS } from '@core/types'

import { createQuotesProvider, quoteOf } from './providers/quotes.provider.ts'
import { quoteBandOf } from './quote-length.ts'
import { QUOTES, type Quote } from './quotes.ts'

const words = (text: string) => text.split(' ').length

describe('the quotes', () => {
  it('can all be typed: nothing but the characters a keyboard has, one space at a time', () => {
    for (const { text } of QUOTES) {
      expect(text).toMatch(/^[ -~]+$/u)
      expect(cleanPassage(text)).toBe(text)
    }
  })

  it('are sentences: each opens with a capital and is finished', () => {
    for (const { text } of QUOTES) {
      expect(text).toMatch(/^"?[A-Z]/u)
      expect(text).toMatch(/[.!?]"?$/u)
      expect(text.split('"').length % 2, text).toBe(1)
    }
  })

  it('each say who wrote them and where, and are there once', () => {
    for (const quote of QUOTES) {
      expect(quote.author.trim()).not.toBe('')
      expect(quote.work.trim()).not.toBe('')
      expect(quoteOf(quote.text)).toBe(quote)
    }
    expect(new Set(QUOTES.map(({ text }) => text)).size).toBe(QUOTES.length)
  })

  it('come in enough of every length to go a while without a repeat', () => {
    for (const length of ['short', 'medium', 'long'] as const) {
      const found = QUOTES.filter(({ text }) => quoteBandOf(words(text)) === length)
      expect(found.length, length).toBeGreaterThanOrEqual(30)
    }
  })
})

describe('dealing them', () => {
  const quote = (text: string): Quote => ({ text, author: 'Someone', work: 'Something' })
  const deal = (provider: ReturnType<typeof createQuotesProvider>, count: number) =>
    Array.from({ length: count }, () => provider.provide({ wordCount: 15 }).text)

  it('goes through every quote before any comes round again', () => {
    const dealt = deal(createQuotesProvider(), QUOTES.length)
    expect(new Set(dealt).size).toBe(QUOTES.length)
  })

  it('never deals the same quote twice running, whatever the shuffle does', () => {
    const quotes = ['One.', 'Two.', 'Three.'].map(quote)
    for (const value of [0, 0.2, 0.4, 0.6, 0.8, 0.999]) {
      const dealt = deal(createQuotesProvider({ quotes, random: () => value }), 12)
      dealt.forEach((text, index) => expect(text).not.toBe(dealt[index - 1]))
    }
  })

  it('deals only the length asked for, and says so where there is none', () => {
    for (const length of QUOTE_LENGTHS) {
      const dealt = deal(createQuotesProvider({ length }), 40)
      if (length !== 'any') for (const text of dealt) expect(quoteBandOf(words(text))).toBe(length)
    }
    expect(() => createQuotesProvider({ quotes: [quote('One.')], length: 'long' })).toThrow(/no quotes/u)
  })

  it('knows the source of its own quotes and of nothing else', () => {
    expect(quoteOf('Call me maybe.')).toBeNull()
  })
})
