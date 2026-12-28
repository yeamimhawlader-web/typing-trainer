/**
 * GG.Typing Quotes: real sentences, typed as they were written.
 *
 * The nearest thing here to the typing people do all day: capitals, commas,
 * apostrophes and speech marks, where a sentence puts them. One quote is one
 * test. Its length is chosen as short, medium or long rather than as a number
 * of words, and who wrote it is said under it.
 *
 * The quotes are made here rather than in the screen, so only this page's code
 * carries them.
 */

import { useMemo } from 'react'

import type { GoldenNuggetService } from '@core/nuggets'
import type { SessionService } from '@core/sessions'
import type { TelemetryService } from '@core/telemetry'
import type { TextProvider } from '@core/text'
import { createQuotesProvider, quoteOf } from '@core/text/providers/quotes.provider.ts'
import { useSettingsStore } from '@features/settings/state/settings.store.ts'

import { useGGDocumentTitle } from '../layout/useGGDocumentTitle.ts'
import { GGTypingScreen } from '../screen/GGTypingScreen.tsx'

export interface GGQuotesPageProps {
  /** Injectable for tests; default to the application's own. */
  readonly provider?: TextProvider
  readonly service?: SessionService
  readonly telemetry?: TelemetryService
  readonly goldenNuggets?: GoldenNuggetService
}

export const GGQuotesPage = ({ provider, service, telemetry, goldenNuggets }: GGQuotesPageProps = {}) => {
  useGGDocumentTitle('Quotes')
  const length = useSettingsStore((state) => state.preferences.quoteLength)
  const setLength = useSettingsStore((state) => state.setQuoteLength)
  const quotes = useMemo(() => provider ?? createQuotesProvider({ length }), [length, provider])

  return (
    <GGTypingScreen
      heading="Quotes"
      mode="quotes"
      provider={quotes}
      service={service}
      telemetry={telemetry}
      {...(goldenNuggets === undefined ? {} : { goldenNuggets })}
      fixedText
      quotes={{
        length,
        onLength: (next) => {
          void setLength(next)
        },
        sourceOf: quoteOf,
      }}
    />
  )
}
