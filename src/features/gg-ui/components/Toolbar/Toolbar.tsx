/**
 * The toolbar: the mode, Hover Mode's difficulty, and what the test is made of.
 *
 * The mode is a route rather than a setting — ordinary practice at `/gg`, Hover
 * Mode at `/gg/hover` — so a mode is a page that can be linked to and returned
 * to, and the two can never be mixed within one test. Hover Mode's difficulty is
 * part of the mode control: its glass node unfolds into the three difficulties
 * in a row of their own beneath the toolbar (see HoverSelector).
 *
 * What is here is what a typist changes between one test and the next: how
 * long it runs, which words it is drawn from, whether it is dressed with
 * punctuation and numbers. How the screen is *set* — the typeface and the text
 * size — is not: that is chosen once and then left, and it lives in settings
 * with the theme and the caret. Both of the typing tests this application is
 * measured against draw the line in the same place, and the second row of this
 * toolbar was nine pills of appearance before they were moved.
 *
 * The shape — a number of words, or a length of time — is a preference kept by
 * the settings store, both lengths at once, so switching between them
 * remembers each.
 *
 * A drill has no length to choose: it is the material it was generated as, and
 * different text would make its before-and-after comparison meaningless. So the
 * shape is not offered for one.
 *
 * A quote is as long as it is, so the Quotes mode chooses a kind of length
 * instead: any, short, medium or long.
 *
 * Pace and Sound are the same shape of control as the mode: glass nodes that
 * unfold, into the speeds a pace caret can keep and the keyboards to type on.
 * All three are branch trees of one control, and the toolbar is where they are
 * in use (BranchTreesScope): only one is ever out, in the one row beneath the
 * nodes, and a press anywhere else folds it.
 */

import type { PaceTargets } from '@core/statistics'
import { QUOTE_BAND_WORDS } from '@core/text'
import {
  QUOTE_LENGTHS,
  VOCABULARIES,
  type HoverDifficulty,
  type PaceChoice,
  type PracticeMode,
  type PracticeWordCount,
  type QuoteLength,
  type Vocabulary,
} from '@core/types'
import type { SoundPreference } from '@features/sound'
import type { WordCount } from '@features/typing'

import { ControlField, PillGroup, TogglePill, type PillOption } from '../controls/controls.tsx'
import { HoverSelector, type GGMode } from '../HoverSelector/HoverSelector.tsx'
import { PaceSelector } from '../PaceSelector/PaceSelector.tsx'
import { SoundSelector } from '../SoundSelector/SoundSelector.tsx'
import { BranchTreesScope } from '../Unfold/BranchTreesScope.tsx'
import { TestShape } from './TestShape.tsx'

import styles from './Toolbar.module.css'

const VOCABULARY_NAMES: Readonly<Record<Vocabulary, string>> = { normal: 'Normal', advanced: 'Advanced' }
const VOCABULARY_DESCRIPTIONS: Readonly<Record<Vocabulary, string>> = {
  normal: 'Normal: the two hundred most frequent words',
  advanced: 'Advanced: a wider vocabulary of longer words',
}

const VOCABULARY_OPTIONS: readonly PillOption<Vocabulary>[] = VOCABULARIES.map((vocabulary) => ({
  value: vocabulary,
  label: VOCABULARY_NAMES[vocabulary],
  accessibleLabel: VOCABULARY_DESCRIPTIONS[vocabulary],
}))

const QUOTE_LENGTH_NAMES: Readonly<Record<QuoteLength, string>> = {
  any: 'Any',
  short: 'Short',
  medium: 'Medium',
  long: 'Long',
}
const QUOTE_LENGTH_DESCRIPTIONS: Readonly<Record<QuoteLength, string>> = {
  any: 'Any length',
  short: `Short: up to ${QUOTE_BAND_WORDS.short} words`,
  medium: `Medium: up to ${QUOTE_BAND_WORDS.medium} words`,
  long: `Long: more than ${QUOTE_BAND_WORDS.medium} words`,
}

const QUOTE_LENGTH_OPTIONS: readonly PillOption<QuoteLength>[] = QUOTE_LENGTHS.map((length) => ({
  value: length,
  label: QUOTE_LENGTH_NAMES[length],
  accessibleLabel: QUOTE_LENGTH_DESCRIPTIONS[length],
}))

export type { GGMode }

export interface ToolbarProps {
  /** The mode on screen. Null where there is no choice, such as a drill. */
  readonly mode: GGMode | null
  /** Hover Mode's difficulty: chosen in Hover Mode, shown folding away when leaving it. */
  readonly hoverDifficulty: HoverDifficulty
  /** How to change it. Absent outside Hover Mode. */
  readonly onHoverDifficultyChange?: ((difficulty: HoverDifficulty) => void) | undefined
  /**
   * What ends a test — a word count or a time — and the two lengths it
   * remembers. Null for a drill, which is the material it was built as.
   */
  readonly shape: {
    readonly mode: PracticeMode
    readonly words: WordCount
    readonly seconds: number
    readonly onWords: (count: WordCount) => void
    readonly onTime: (seconds: number) => void
    /** False where only a number of words makes sense. */
    readonly timeOffered?: boolean
  } | null
  /** Sound off, the pack it is on, or the preset it is. Changed in Settings, where the node leads. */
  readonly sound: SoundPreference
  /** Whether the sounds are a mix of recordings rather than a pack or a preset. */
  readonly soundMixed?: boolean
  /**
   * How ordinary practice's text is dressed: punctuation, numbers, both or
   * neither. Null where the text is not ordinary practice's to dress.
   */
  readonly dress?: {
    readonly punctuation: boolean
    readonly numbers: boolean
    readonly onPunctuation: (on: boolean) => void
    readonly onNumbers: (on: boolean) => void
    /** The vocabulary the words are drawn from: normal, or advanced. */
    readonly vocabulary: Vocabulary
    readonly onVocabulary: (vocabulary: Vocabulary) => void
  } | null
  /** How long a quote the Quotes mode deals. Null in every other mode. */
  readonly quotes?: {
    readonly length: QuoteLength
    readonly onLength: (length: QuoteLength) => void
  } | null
  /** The pace caret: which of the typist's speeds, what those speeds are, and the one kept now. */
  readonly pace: PaceChoice
  readonly onPaceChange: (pace: PaceChoice) => void
  readonly paceTargets: PaceTargets | null
  readonly paceWpm: number | null
}

export const Toolbar = ({
  mode,
  hoverDifficulty,
  onHoverDifficultyChange,
  shape,
  sound,
  soundMixed = false,
  pace,
  onPaceChange,
  paceTargets,
  paceWpm,
  dress = null,
  quotes = null,
}: ToolbarProps) => (
  <BranchTreesScope>
  <div className={styles.toolbar}>
    {mode !== null && (
      <HoverSelector mode={mode} difficulty={hoverDifficulty} onDifficultyChange={onHoverDifficultyChange} />
    )}

    <div className={styles.settings}>
      {shape !== null && (
        <>
          <TestShape
            mode={shape.mode}
            words={shape.words as PracticeWordCount}
            seconds={shape.seconds}
            onWords={shape.onWords}
            onTime={shape.onTime}
            timeOffered={shape.timeOffered ?? true}
          />
        </>
      )}

      {quotes !== null && (
        <ControlField label="Length">
          <PillGroup
            name="gg-quote-length"
            label="Quote length"
            options={QUOTE_LENGTH_OPTIONS}
            value={quotes.length}
            onChange={quotes.onLength}
          />
        </ControlField>
      )}

      {dress !== null && (
        <>
          <ControlField label="Vocabulary">
            <PillGroup
              name="gg-vocabulary"
              label="Vocabulary"
              options={VOCABULARY_OPTIONS}
              value={dress.vocabulary}
              onChange={dress.onVocabulary}
            />
          </ControlField>
          <ControlField label="Add">
          <div role="group" aria-label="Text" className={styles.dress}>
            <TogglePill
              label="Punctuation"
              description="Sentences, with capitals and commas"
              checked={dress.punctuation}
              onChange={dress.onPunctuation}
            />
            <TogglePill
              label="Numbers"
              description="Figures among the words"
              checked={dress.numbers}
              onChange={dress.onNumbers}
            />
          </div>
          </ControlField>
        </>
      )}
    </div>

    <PaceSelector value={pace} onChange={onPaceChange} targets={paceTargets} wpm={paceWpm} />

    <SoundSelector value={sound} mixed={soundMixed} />
  </div>
  </BranchTreesScope>
)
