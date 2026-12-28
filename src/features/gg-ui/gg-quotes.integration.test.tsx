/**
 * The Quotes mode over the real application, end to end in jsdom.
 *
 * The shell, the session, the engine, storage and the settings store are the
 * real ones, with storage in memory. Each test types the way a typist does and
 * asserts on what the page shows and what the application ends up holding. The
 * quotes and how they are dealt are tested in `@core/text`.
 */

import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ROUTES } from '@app/routes.ts'
import { DEFAULT_PREFERENCES } from '@config'
import { createGoldenNuggetService, type GoldenNuggetService } from '@core/nuggets'
import { createMemoryAdapter } from '@core/persistence'
import { createSessionServiceOver, type SessionService } from '@core/sessions'
import { createTelemetryServiceOver, type TelemetryService } from '@core/telemetry'
import { quoteBandOf, type TextProvider } from '@core/text'
import { quoteOf } from '@core/text/providers/quotes.provider.ts'
import { QUOTES } from '@core/text/quotes.ts'
import { formatMode, formatSource } from '@features/results/format.ts'
import { settingsStore } from '@features/settings/state/settings.store.ts'

import { GGLayout } from './layout/GGLayout.tsx'
import { GGQuotesPage } from './pages/GGQuotesPage.tsx'
import { removeTheme } from './themes/apply-theme.ts'

/** One with capitals, an apostrophe, speech marks and a comma inside them. */
const QUOTE = QUOTES.find(({ text }) => text.startsWith('"Christmas won\'t be'))?.text ?? ''
const oneQuote: TextProvider = {
  id: 'quotes',
  label: 'Quotes',
  provide: () => ({ text: QUOTE, sourceId: 'quotes' }),
}

let sessions: SessionService
let telemetry: TelemetryService
let nuggets: GoldenNuggetService
let now = 10_000

beforeEach(() => {
  const adapter = createMemoryAdapter()
  sessions = createSessionServiceOver(adapter)
  telemetry = createTelemetryServiceOver(adapter)
  nuggets = createGoldenNuggetService(createMemoryAdapter())
  settingsStore.setState({ preferences: DEFAULT_PREFERENCES, status: 'ready' })
  now = 10_000
  vi.spyOn(performance, 'now').mockImplementation(() => now)
})

afterEach(() => {
  vi.restoreAllMocks()
  removeTheme()
})

const renderQuotes = async (provider?: TextProvider) => {
  render(
    <MemoryRouter initialEntries={[ROUTES.ggQuotes]}>
      <Routes>
        <Route element={<GGLayout />}>
          <Route
            path={ROUTES.ggQuotes}
            element={
              <GGQuotesPage
                {...(provider === undefined ? {} : { provider })}
                service={sessions}
                telemetry={telemetry}
                goldenNuggets={nuggets}
              />
            }
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('region', { name: 'Words to type' })
  // The field takes focus once it is listening; a key before that is lost.
  await waitFor(() => expect(field()).toHaveFocus())
}

const stream = () => screen.getByRole('region', { name: 'Words to type' })
const field = () => screen.getByRole('textbox', { name: 'Type the words above' }) as HTMLTextAreaElement
const squeezed = (text: string) => text.replaceAll(/\s/gu, '')
/** The quote on screen, found by its letters: the stream sets each word apart. */
const onScreen = () => QUOTES.find(({ text }) => squeezed(text) === squeezed(stream().textContent ?? ''))

const typeText = (text: string, gapMs = 90) => {
  act(() => {
    for (const character of Array.from(text)) {
      now += gapMs
      field().dispatchEvent(
        new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: character }),
      )
    }
  })
}

describe('the Quotes mode', () => {
  it('is typed as it was written, marks and capitals too, and saved as a quote', async () => {
    await renderQuotes(oneQuote)

    typeText(QUOTE)

    await waitFor(async () => expect(await sessions.getAll()).toHaveLength(1))
    const [saved] = await sessions.getAll()
    expect(saved?.text).toBe(QUOTE)
    expect(saved?.metrics.accuracy).toBe(1)
    expect(saved?.context.mode).toBe('quote')
    if (saved === undefined) return
    expect(formatMode(saved)).toBe('Quote')
    expect(formatSource(saved)).toBe('Quotes')
  })

  it('counts a small letter for a capital as the mistake it is', async () => {
    await renderQuotes(oneQuote)

    typeText(QUOTE.toLowerCase())

    await waitFor(async () => expect(await sessions.getAll()).toHaveLength(1))
    expect((await sessions.getAll())[0]?.metrics.accuracy).toBeLessThan(1)
  })

  it('says who wrote it, before the test and beside the result', async () => {
    await renderQuotes(oneQuote)
    expect(screen.getByText('Little Women').parentElement).toHaveTextContent('Louisa May Alcott, Little Women')

    typeText(QUOTE)

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByText('Little Women')).toBeInTheDocument()
  })

  it('offers a kind of length, deals only that, and remembers it', async () => {
    const user = userEvent.setup()
    await renderQuotes()
    const lengths = screen.getByRole('radiogroup', { name: 'Quote length' })
    expect(within(lengths).getAllByRole('radio')).toHaveLength(4)
    expect(within(lengths).getByRole('radio', { name: 'Any length' })).toBeChecked()

    for (const [name, length] of [[/^Long/u, 'long'], [/^Short/u, 'short'], [/^Medium/u, 'medium']] as const) {
      // One press at a time, as a typist makes them.
      // oxlint-disable-next-line no-await-in-loop
      await user.click(within(lengths).getByRole('radio', { name }))
      const quote = onScreen()
      expect(quote).toBeDefined()
      expect(quoteBandOf(quote?.text.split(' ').length ?? 0)).toBe(length)
      expect(quoteOf(quote?.text ?? '')).toBe(quote)
      expect(settingsStore.getState().preferences.quoteLength).toBe(length)
    }
  })

  it('offers nothing that would change the words: no word count, clock, vocabulary or dressing', async () => {
    settingsStore.setState({
      preferences: { ...DEFAULT_PREFERENCES, practiceMode: 'time', punctuation: true, numbers: true },
      status: 'ready',
    })
    await renderQuotes()

    expect(screen.queryByRole('radiogroup', { name: 'Test length in words' })).not.toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: 'Test length in time' })).not.toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: 'Vocabulary' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Text' })).not.toBeInTheDocument()
    expect(onScreen()).toBeDefined()
    expect(screen.getByRole('link', { name: /^Quotes/u })).toHaveAttribute('aria-current', 'page')
  })

  it('keeps a troublesome word as the word, without the comma or speech marks round it', async () => {
    await renderQuotes(oneQuote)
    const at = QUOTE.indexOf('presents,"')
    expect(at).toBeGreaterThan(0)

    typeText(QUOTE.slice(0, at))
    typeText('zzzzz')

    await waitFor(async () => expect((await nuggets.getAll()).map(({ word }) => word)).toEqual(['presents']))
  })
})
