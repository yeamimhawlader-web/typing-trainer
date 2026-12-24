/**
 * The sticky note: an introduction before any word is kept, again at the first
 * word, then once per ten, and never during a test.
 */

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { createTypingEngine } from '@core/engine'
import { createGoldenNuggetService, type GoldenNuggetService } from '@core/nuggets'
import { createMemoryAdapter } from '@core/persistence'
import { timestamp } from '@core/types'

import { NuggetNote } from './NuggetNote.tsx'

const keep = async (service: GoldenNuggetService, count: number, from = 0): Promise<void> => {
  for (let index = from; index < from + count; index += 1) {
    // oxlint-disable-next-line no-await-in-loop
    await service.recordFocus({
      reason: 'mistakes',
      word: `word${index}`,
      language: 'en',
      difficulty: 'standard',
      cleared: false,
      mistakes: 3,
      at: 1_000 + index,
      testId: `test-${index}`,
    })
  }
}

const show = (service: GoldenNuggetService, engine = createTypingEngine()) => {
  render(
    <MemoryRouter>
      <NuggetNote service={service} engine={engine} />
    </MemoryRouter>,
  )
  return engine
}

describe('the Golden Nuggets sticky note', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(cleanup)

  it('is there before any word is kept, saying what Golden Nuggets are', async () => {
    const service = createGoldenNuggetService(createMemoryAdapter())
    show(service)

    expect(await screen.findByText(/three times and it is kept/u)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Okay' }))
    expect(screen.queryByText(/three times and it is kept/u)).toBeNull()

    // Put away, it stays away until a word is kept.
    cleanup()
    show(service)
    await expect(screen.findByText(/Golden Nugget/u, undefined, { timeout: 300 })).rejects.toThrow()

    cleanup()
    await keep(service, 1)
    show(service)
    expect(await screen.findByText(/1 Golden Nugget!/u)).toBeTruthy()
  })

  it('appears before the first ten, with the count so far', async () => {
    const service = createGoldenNuggetService(createMemoryAdapter())
    await keep(service, 4)
    show(service)

    expect(await screen.findByText(/4 Golden Nuggets!/u)).toBeTruthy()
  })

  it('appears at ten, with a way to practise them', async () => {
    const service = createGoldenNuggetService(createMemoryAdapter())
    await keep(service, 10)
    show(service)

    expect(await screen.findByText(/10 Golden Nuggets!/u)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Practise them' }).getAttribute('href')).toBe('/gg/hover/nuggets')
  })

  it('once put away, stays away until the next ten', async () => {
    const service = createGoldenNuggetService(createMemoryAdapter())
    await keep(service, 12)
    show(service)
    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }))
    expect(screen.queryByText(/Golden Nuggets!/u)).toBeNull()

    cleanup()
    show(service)
    await expect(screen.findByText(/Golden Nuggets!/u, undefined, { timeout: 300 })).rejects.toThrow()

    cleanup()
    await keep(service, 8, 12)
    show(service)
    expect(await screen.findByText(/20 Golden Nuggets!/u)).toBeTruthy()
  })

  it('still respects a ten put away before the introduction existed', async () => {
    window.localStorage.setItem('gg.nugget-note.answered', '10')
    const service = createGoldenNuggetService(createMemoryAdapter())
    await keep(service, 15)
    show(service)

    await expect(screen.findByText(/Golden Nugget/u, undefined, { timeout: 300 })).rejects.toThrow()
  })

  it('steps aside when a test starts', async () => {
    const service = createGoldenNuggetService(createMemoryAdapter())
    await keep(service, 10)
    const engine = show(service)
    await screen.findByText(/10 Golden Nuggets!/u)

    engine.start({ text: 'the quick', sourceId: 'test' }, timestamp(1_000))

    await waitFor(() => expect(screen.queryByText(/Golden Nuggets!/u)).toBeNull())
  })
})
