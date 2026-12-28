/**
 * Test environment setup, applied to every test file.
 *
 * Vitest globals are deliberately off: tests import `describe`/`it`/`expect`
 * explicitly, which keeps test files honest about their dependencies and means
 * no ambient types leak into application code.
 */

import '@testing-library/jest-dom/vitest'

import { cleanup, configure, getConfig } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * How long `findBy…` and `waitFor` keep looking before they give up.
 *
 * The default second was a deadline, not a wait: the integration tests render a
 * whole screen, type a text through the real engine and wait on storage, and on
 * a machine running several test files at once a second of that is ordinary.
 * Tests that passed alone failed in the full run, which says nothing about the
 * application.
 *
 * Nothing waits longer than it needs to — a condition that holds resolves at
 * once — so this costs nothing while tests pass. It only moves the point at
 * which a genuinely broken wait is reported.
 *
 * A test that asserts something never appears must pass its own short timeout,
 * since otherwise it would sit here for the whole five seconds.
 */
configure({ asyncUtilTimeout: 5_000 })

/**
 * A wait ends when the screen is working, not when it is drawn.
 *
 * React draws a screen first and runs its effects a moment later, and effects
 * are where the typing field starts listening. `findBy…` answers the instant
 * the words are on the page, so about one time in twelve a test began typing in
 * between: every key landed on a field nobody was listening to, and the test
 * then waited five seconds for a result that could not come. It looked like
 * slowness, which is why raising the timeout above never cured it.
 *
 * So each wait also lets the work React has already queued run before it hands
 * back. React queues it with `setImmediate` here, and a turn taken the same way
 * afterwards comes after it. Taken now, before a test can put a fake clock in
 * its place. A person cannot type into a gap this size, so this is the tests
 * being made as slow as a hand, not a fault being hidden.
 */
const { setImmediate: nextTurn } = globalThis as unknown as { setImmediate: (run: () => void) => void }
const { asyncWrapper } = getConfig()

configure({
  asyncWrapper: (wait) =>
    asyncWrapper(async () => {
      const found = await wait()
      await new Promise<void>((resolve) => {
        nextTurn(resolve)
      })
      return found
    }),
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})
