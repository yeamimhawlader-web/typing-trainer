/**
 * Types a whole text on a screen that has only just appeared.
 *
 * A screen shown once something has been read arrives from a promise, outside
 * the first render, and starts listening a moment after its words are visible.
 * No one can type in that gap; a test can, and then nothing it typed counts:
 * about one run in ten of the drill tests failed that way. So the first
 * character is pressed until the test has it, and only then the rest.
 */

import { waitFor } from '@testing-library/react'
import { expect } from 'vitest'

export const typeOnceListening = async (
  text: string,
  /** The region the words are in. */
  stream: () => HTMLElement,
  typeText: (text: string) => void,
): Promise<void> => {
  const [first = '', ...rest] = Array.from(text)
  const started = () => stream().querySelector<HTMLElement>('[data-i]')?.dataset.state !== 'pending'
  await waitFor(() => {
    if (!started()) typeText(first)
    expect(started()).toBe(true)
  })
  typeText(rest.join(''))
}
