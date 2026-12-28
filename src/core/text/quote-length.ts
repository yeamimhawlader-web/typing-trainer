/**
 * What counts as a short, a medium or a long quote.
 *
 * In one place because two things have to agree on it: the length a typist
 * chooses, and which earlier quotes a finished one is measured against.
 */

import type { QuoteLength } from '@core/types'

/** A length a quote can be, as opposed to the choice of not minding. */
export type QuoteBand = Exclude<QuoteLength, 'any'>

/** The most words in a short quote and in a medium one. Longer is long. */
export const QUOTE_BAND_WORDS = { short: 15, medium: 35 } as const

export const quoteBandOf = (words: number): QuoteBand =>
  words <= QUOTE_BAND_WORDS.short ? 'short' : words <= QUOTE_BAND_WORDS.medium ? 'medium' : 'long'
