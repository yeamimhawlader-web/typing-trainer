/**
 * A sticky note, pinned to the corner, about Golden Nuggets.
 *
 * It is there from the start rather than waiting to be earned: with no words
 * kept yet it says what Golden Nuggets are, it comes back for the first word
 * kept, and after that once for each ten (ten, twenty, …). Never while a test
 * is running: it waits for the test to end, and steps aside the moment another
 * starts. It takes no focus; it is a note left on the desk, not a dialog.
 *
 * Which of those was last answered is remembered in this browser. Where that
 * cannot be read or written the note still works, and may simply be seen again.
 */

import '@fontsource-variable/caveat'

import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'

import { ROUTES } from '@app/routes.ts'
import type { TypingEngine } from '@core/engine'
import type { GoldenNuggetService } from '@core/nuggets'

import { NUGGET_NOTE } from '../../themes/themes.ts'

import styles from './NuggetNote.module.css'

export const NUGGETS_PER_NOTE = 10
const STORAGE_KEY = 'gg.nugget-note.answered'

/** The introduction, before any word is kept. */
const INTRODUCTION = 0
/** The first word kept, and any count short of the first ten. */
const FIRST_WORD = 1

/** The last note put away, or -1 for none: the introduction is note 0. */
const answered = (): number => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === null) return -1
    const value = Number(stored)
    return Number.isFinite(value) ? value : -1
  } catch {
    return -1
  }
}

/** Which note a number of kept words calls for. */
const noteFor = (kept: number): number =>
  kept === 0 ? INTRODUCTION : kept < NUGGETS_PER_NOTE ? FIRST_WORD : Math.floor(kept / NUGGETS_PER_NOTE) * NUGGETS_PER_NOTE

const answer = (milestone: number): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(milestone))
  } catch {
    // Seen again another day; nothing worse.
  }
}

const COLOURS = {
  '--gg-note-paper': NUGGET_NOTE.paper,
  '--gg-note-pin': NUGGET_NOTE.pin,
  '--gg-note-ink': NUGGET_NOTE.ink,
  '--gg-note-shade': NUGGET_NOTE.shade,
} as CSSProperties

export interface NuggetNoteProps {
  readonly service: GoldenNuggetService
  readonly engine: TypingEngine
}

export const NuggetNote = ({ service, engine }: NuggetNoteProps) => {
  /** The note to show, or null while there is nothing to say. */
  const [milestone, setMilestone] = useState<number | null>(null)
  const [kept, setKept] = useState(0)

  useEffect(() => {
    let live = true
    const look = (): void => {
      service.getAll().then(
        (nuggets) => {
          if (!live) return
          const reached = noteFor(nuggets.length)
          setKept(nuggets.length)
          setMilestone(reached > answered() ? reached : null)
        },
        () => undefined,
      )
    }
    if (engine.getSnapshot().status !== 'running') look()
    const stop = engine.on((event) => {
      if (event.type === 'started') setMilestone(null)
      // A beat after the end, so the last word kept has been written.
      if (event.type === 'finished') window.setTimeout(look, 600)
    })
    return () => {
      live = false
      stop()
    }
  }, [engine, service])

  const dismiss = useCallback(() => {
    if (milestone !== null) answer(milestone)
    setMilestone(null)
  }, [milestone])

  if (milestone === null) return null

  return (
    <aside className={styles.note} style={COLOURS} aria-label="A note about your Golden Nuggets">
      <span className={styles.pin} aria-hidden="true" />
      <p className={styles.words}>
        {milestone === INTRODUCTION ? (
          <>
            Golden Nuggets! Trip over the same word three times and it is kept for you, so you can practise just the
            words your fingers find hard. Type a few tests and see what you collect.
          </>
        ) : (
          <>
            {kept} Golden {kept === 1 ? 'Nugget' : 'Nuggets'}! These are the words that trip your fingers up. Give
            them a few minutes of practice and your speed will climb — the tricky ones are where the seconds hide.
          </>
        )}
      </p>
      <p className={styles.sign}>— Hovertyping</p>
      <div className={styles.actions}>
        <Link to={ROUTES.ggHoverNuggets} className={styles.go} onClick={dismiss}>
          {milestone === INTRODUCTION ? 'See how' : 'Practise them'}
        </Link>
        <button type="button" className={styles.later} onClick={dismiss}>
          {milestone === INTRODUCTION ? 'Okay' : 'Not now'}
        </button>
      </div>
    </aside>
  )
}
