/**
 * Settings state.
 *
 * User preferences, persisted through the storage adapter and restored at
 * start-up. Kept entirely apart from session history: clearing history never
 * touches a preference, and a preference never lives inside a session record.
 *
 * Created by a factory taking its adapter, so tests drive it with an in-memory
 * one and no mocks.
 */

import { useStore } from 'zustand'
import { createStore, type StoreApi } from 'zustand/vanilla'

import { DEFAULT_PREFERENCES } from '@config'
import { storage, type StorageAdapter } from '@core/persistence'
import {
  createPreferencesRecord,
  preferencesRecord,
  type PreferencesRecord,
} from '@core/preferences'
import {
  HOVER_DIFFICULTIES,
  OPENINGS,
  PACE_CHOICES,
  PRACTICE_MODES,
  PRACTICE_WORD_COUNTS,
  QUOTE_LENGTHS,
  STREAM_FONTS,
  TEXT_SIZES,
  VOCABULARIES,
  type HoverDifficulty,
  type Opening,
  CARETS,
  LINE_SCROLLS,
  type Caret,
  type LineScroll,
  type PaceChoice,
  type PracticeMode,
  type PracticeWordCount,
  type QuoteLength,
  type SoundPreference,
  type StreamFont,
  type TextSize,
  type ThemePreference,
  type UserPreferences,
  type Vocabulary,
} from '@core/types'
// The theme registry itself, not the GG.Typing feature's entry point: a leaf
// module with no imports, so settings and the shell cannot form a cycle.
import { themeIdFromStored } from '@features/gg-ui/themes/themes.ts'
// The timed mode's own rules about what a time may be, for the same reason.
import { clampTime, isValidTime } from '@features/typing/modes/timed.ts'
// The sound packs themselves, for the same reason: one list of packs.
import { soundChoiceFromStored } from '@features/sound/voices.ts'
import { presetByChoice, sampleChoicesFromStored, type SampleMoment } from '@features/sound/samples.ts'

export type SettingsStatus = 'idle' | 'loading' | 'ready'

export interface SettingsState {
  readonly preferences: UserPreferences
  readonly status: SettingsStatus
  readonly hydrate: () => Promise<void>
  readonly setTheme: (theme: ThemePreference) => Promise<void>
  readonly setPracticeWordCount: (count: PracticeWordCount) => Promise<void>
  readonly setPracticeMode: (mode: PracticeMode) => Promise<void>
  readonly setPracticeSeconds: (seconds: number) => Promise<void>
  readonly setTextSize: (size: TextSize) => Promise<void>
  readonly setStreamFont: (font: StreamFont) => Promise<void>
  readonly setVocabulary: (vocabulary: Vocabulary) => Promise<void>
  readonly setQuoteLength: (quoteLength: QuoteLength) => Promise<void>
  readonly setHoverDifficulty: (difficulty: HoverDifficulty) => Promise<void>
  /**
   * Off, a pack, or a preset (`preset:<id>`). A preset is the pack under it and
   * its recordings, set together; a pack on its own is that pack with none.
   * Off keeps the recordings, for when sound comes back.
   */
  readonly setSound: (sound: SoundPreference) => Promise<void>
  readonly setSoundVolume: (volume: number) => Promise<void>
  /** A recording for one moment, or null for its built-in sound. */
  readonly setSoundSample: (moment: SampleMoment, id: string | null) => Promise<void>
  readonly setPace: (pace: PaceChoice) => Promise<void>
  readonly setPunctuation: (punctuation: boolean) => Promise<void>
  readonly setNumbers: (numbers: boolean) => Promise<void>
  readonly setOpening: (opening: Opening) => Promise<void>
  readonly setLineScroll: (lineScroll: LineScroll) => Promise<void>
  readonly setCaret: (caret: Caret) => Promise<void>
}

/**
 * The preferences a stored record actually supplies, and only valid ones.
 *
 * The stored value came off disk and is treated as untrusted. Spreading it over
 * the defaults unchecked would accept `{"theme":"neon-purple"}` as a theme or a
 * word count of 9999 as a practice length; each field is taken only if it is one
 * this build understands, and anything else falls back to its default.
 */
const validPreferences = (stored: unknown): Partial<UserPreferences> => {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {}

  const record = stored as Record<string, unknown>
  const result: {
    theme?: ThemePreference
    practiceWordCount?: PracticeWordCount
    practiceMode?: PracticeMode
    practiceSeconds?: number
    textSize?: TextSize
    streamFont?: StreamFont
    vocabulary?: Vocabulary
    quoteLength?: QuoteLength
    hoverDifficulty?: HoverDifficulty
    sound?: SoundPreference
    soundVolume?: number
    soundSamples?: Readonly<Record<string, string>>
    pace?: PaceChoice
    punctuation?: boolean
    opening?: Opening
    lineScroll?: LineScroll
    caret?: Caret
    numbers?: boolean
  } = {}

  // A theme the registry knows, or one of the two themes earlier versions
  // stored, carried over.
  const theme = themeIdFromStored(record['theme'])
  if (theme !== null) result.theme = theme

  const count = record['practiceWordCount']
  const known = PRACTICE_WORD_COUNTS.find((option) => option === count)
  if (known !== undefined) result.practiceWordCount = known

  const practiceMode = PRACTICE_MODES.find((option) => option === record['practiceMode'])
  if (practiceMode !== undefined) result.practiceMode = practiceMode

  // The times this build will run; see features/typing's timed mode.
  if (isValidTime(record['practiceSeconds'])) result.practiceSeconds = record['practiceSeconds']

  const size = TEXT_SIZES.find((option) => option === record['textSize'])
  if (size !== undefined) result.textSize = size

  const font = STREAM_FONTS.find((option) => option === record['streamFont'])
  if (font !== undefined) result.streamFont = font

  const vocabulary = VOCABULARIES.find((option) => option === record['vocabulary'])
  if (vocabulary !== undefined) result.vocabulary = vocabulary

  const quoteLength = QUOTE_LENGTHS.find((option) => option === record['quoteLength'])
  if (quoteLength !== undefined) result.quoteLength = quoteLength

  const difficulty = HOVER_DIFFICULTIES.find((option) => option === record['hoverDifficulty'])
  if (difficulty !== undefined) result.hoverDifficulty = difficulty

  // A pack this build knows, or what the first version of sound stored: a switch.
  const sound = soundChoiceFromStored(record['sound'] ?? record['soundEnabled'])
  if (sound !== null) result.sound = sound

  const volume = record['soundVolume']
  if (typeof volume === 'number' && Number.isFinite(volume) && volume >= 0 && volume <= 100) {
    result.soundVolume = Math.round(volume)
  }

  // Only recordings this build has, each for the moment it belongs to. A sound
  // chosen before there were recordings is that sound alone: the default
  // preset's recordings must not land on top of someone's own choice.
  if (record['soundSamples'] !== undefined) result.soundSamples = sampleChoicesFromStored(record['soundSamples'])
  else if (sound !== null) result.soundSamples = {}

  const pace = PACE_CHOICES.find((option) => option === record['pace'])
  if (pace !== undefined) result.pace = pace

  if (typeof record['punctuation'] === 'boolean') result.punctuation = record['punctuation']
  if (typeof record['numbers'] === 'boolean') result.numbers = record['numbers']

  const opening = OPENINGS.find((option) => option === record['opening'])
  if (opening !== undefined) result.opening = opening
  const lineScroll = LINE_SCROLLS.find((option) => option === record['lineScroll'])
  if (lineScroll !== undefined) result.lineScroll = lineScroll
  const caret = CARETS.find((option) => option === record['caret'])
  if (caret !== undefined) result.caret = caret

  return result
}

/**
 * @param adapter where preferences are kept.
 * @param record the stored preferences and the moment they were last chosen.
 *   The application passes the one shared record, because account syncing
 *   writes through the same object and this store listens to it; a test gets
 *   its own over its own adapter, which is all a test needs.
 */
export const createSettingsStore = (
  adapter: StorageAdapter,
  record: PreferencesRecord = createPreferencesRecord(adapter),
): StoreApi<SettingsState> =>
  createStore<SettingsState>()((set, get) => {
    const persist = async (preferences: UserPreferences): Promise<void> => {
      // Update first: the UI should never wait on a disk write to repaint.
      set({ preferences })
      // A local choice, so the record keeps it quietly: this store already
      // knows, having just set it above.
      await record.write(preferences, Date.now())
    }

    /*
     * Settings arriving from the account, which happens when a typist signs in
     * on a second browser. Applied as they land, so the theme changes under
     * them rather than on the next reload -- which is the whole point of
     * settings following a typist about.
     *
     * Applied, not judged: whether an arriving record should win is decided by
     * the syncing, which is the only part of this that knows whose browser
     * this was last and what the account holds. This store once judged it by
     * the clock, and got the case that matters most wrong -- a second person
     * signing in on a shared browser was left looking at the first person's
     * theme, because theirs was older.
     *
     * Checked exactly as a record off disk is: it came from outside, and the
     * account is no more trusted than the disk.
     */
    record.subscribe((stored) => {
      set({ preferences: { ...DEFAULT_PREFERENCES, ...validPreferences(stored.data) } })
    })

    return {
      preferences: DEFAULT_PREFERENCES,
      status: 'idle',

      hydrate: async () => {
        const { status } = get()
        if (status === 'loading' || status === 'ready') return
        set({ status: 'loading' })

        try {
          const stored = await record.read()

          // Merged over defaults rather than replacing them, so a preference added
          // in a later version is present even in a record written before it.
          set({
            preferences: { ...DEFAULT_PREFERENCES, ...validPreferences(stored.data) },
            status: 'ready',
          })
        } catch (error) {
          // Unreadable storage costs the preferences, not the application.
          console.warn('[settings] failed to read preferences', error)
          set({ preferences: DEFAULT_PREFERENCES, status: 'ready' })
        }
      },

      setTheme: (theme) => persist({ ...get().preferences, theme }),

      setPracticeWordCount: (practiceWordCount) =>
        persist({ ...get().preferences, practiceWordCount }),

      setPracticeMode: (practiceMode) => persist({ ...get().preferences, practiceMode }),

      setPracticeSeconds: (practiceSeconds) =>
        persist({ ...get().preferences, practiceSeconds: clampTime(practiceSeconds) }),

      setTextSize: (textSize) => persist({ ...get().preferences, textSize }),

      setStreamFont: (streamFont) => persist({ ...get().preferences, streamFont }),

      setVocabulary: (vocabulary) => persist({ ...get().preferences, vocabulary }),

      setQuoteLength: (quoteLength) => persist({ ...get().preferences, quoteLength }),

      setHoverDifficulty: (hoverDifficulty) => persist({ ...get().preferences, hoverDifficulty }),

      setSound: (sound) => {
        const preset = presetByChoice(sound)
        if (preset !== null) return persist({ ...get().preferences, sound: preset.base, soundSamples: preset.samples })
        if (sound === 'off') return persist({ ...get().preferences, sound })
        return persist({ ...get().preferences, sound, soundSamples: {} })
      },

      setSoundVolume: (soundVolume) => persist({ ...get().preferences, soundVolume }),

      setSoundSample: (moment, id) => {
        const { [moment]: _replaced, ...rest } = get().preferences.soundSamples
        return persist({ ...get().preferences, soundSamples: id === null ? rest : { ...rest, [moment]: id } })
      },

      setPace: (pace) => persist({ ...get().preferences, pace }),

      setPunctuation: (punctuation) => persist({ ...get().preferences, punctuation }),

      setNumbers: (numbers) => persist({ ...get().preferences, numbers }),

      setOpening: (opening) => persist({ ...get().preferences, opening }),
      setLineScroll: (lineScroll) => persist({ ...get().preferences, lineScroll }),
      setCaret: (caret) => persist({ ...get().preferences, caret }),
    }
  })

export const settingsStore = createSettingsStore(storage, preferencesRecord)

/**
 * Hydrated as soon as this module loads, not from an effect after the first
 * render.
 *
 * The adapter resolves without real waiting, so reading here finishes before
 * React's first render task runs. Starting from an effect instead meant the
 * first paint used defaults and then corrected itself: a 60-word typist saw a
 * 30-word test replaced a frame later, and a light-theme typist saw a flash of
 * dark.
 */
void settingsStore.getState().hydrate()

export const useSettingsStore = <T>(selector: (state: SettingsState) => T): T =>
  useStore(settingsStore, selector)
