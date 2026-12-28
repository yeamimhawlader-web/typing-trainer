/**
 * The Quotes mode's text: one real quote at a time, typed exactly as written.
 *
 * Quotes are dealt, not drawn. Drawing at random repeats itself long before
 * everything has been seen — with fifty quotes, one of the first ten is usually
 * a repeat — and typing a sentence for the second time is remembering it. So
 * they are shuffled like a pack of cards and dealt until the pack runs out,
 * then shuffled again, never with the same quote either side of the shuffle.
 *
 * The length asked for in words is ignored: a quote is as long as it is. What
 * is chosen instead is a kind of length, short, medium or long.
 */

import type { QuoteLength } from '@core/types'

import type { RandomSource } from '../generator.ts'
import { quoteBandOf } from '../quote-length.ts'
import { QUOTES, type Quote } from '../quotes.ts'
import type { TextProvider } from '../types.ts'

export const QUOTES_PROVIDER_ID = 'quotes'

export interface QuotesProviderOptions {
  readonly quotes?: readonly Quote[]
  readonly length?: QuoteLength
  /** Injectable so tests get a fixed sequence. */
  readonly random?: RandomSource
}

/** A shuffled copy: Fisher–Yates, so every order is as likely as any other. */
const shuffled = <T>(items: readonly T[], random: RandomSource): T[] => {
  const pack = [...items]
  for (let index = pack.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    const held = pack[index] as T
    pack[index] = pack[other] as T
    pack[other] = held
  }
  return pack
}

export const createQuotesProvider = ({
  quotes = QUOTES,
  length = 'any',
  random = Math.random,
}: QuotesProviderOptions = {}): TextProvider => {
  const texts = quotes
    .map((quote) => quote.text)
    .filter((text) => length === 'any' || quoteBandOf(text.split(' ').length) === length)
  if (texts.length === 0) throw new Error(`There are no quotes to type at the length "${length}"`)

  let pack: string[] = []
  let last: string | null = null

  const deal = (): string => {
    if (pack.length === 0) {
      pack = shuffled(texts, random)
      // The new pack must not open with the quote the old one closed on.
      if (pack.length > 1 && pack.at(-1) === last) pack.unshift(pack.pop() as string)
    }
    last = pack.pop() as string
    return last
  }

  return {
    id: QUOTES_PROVIDER_ID,
    label: 'Quotes',
    provide: () => ({ text: deal(), sourceId: QUOTES_PROVIDER_ID }),
  }
}

const byText: ReadonlyMap<string, Quote> = new Map(QUOTES.map((quote) => [quote.text, quote]))

/** Who wrote the words on screen, and where. Null for text that is not one of the quotes. */
export const quoteOf = (text: string): Quote | null => byText.get(text) ?? null
