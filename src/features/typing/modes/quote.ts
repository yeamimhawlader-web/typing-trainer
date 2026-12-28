/**
 * The Quotes mode, as a shape of test.
 *
 * It runs as a word test does: over when the last character is typed, with the
 * same idle cap on the clock. What this adds is the name it is saved under, so
 * history can say a test was a quote, and so its speed is measured against
 * other quotes: capitals and commas make a sentence slower than a word list.
 *
 * Not a training mode. This is the most ordinary typing in the application, so
 * the averages and the slow key pairs count it.
 */

import type { SessionModeHooks } from '../hooks/useTypingSession.ts'

export const QUOTE_MODE: SessionModeHooks = {
  isComplete: (snapshot) => snapshot.cursorIndex >= snapshot.characters.length,
  finalContext: (context) => ({ ...context, mode: 'quote' }),
  key: 'quote',
}
