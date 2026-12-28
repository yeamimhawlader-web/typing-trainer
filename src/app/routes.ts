/**
 * Route paths, in one place.
 *
 * Components link via `ROUTES.practice` rather than a '/practice' string
 * literal, so renaming a route is a single edit the compiler verifies.
 */

export const ROUTES = {
  home: '/',
  practice: '/practice',
  history: '/history',
  statistics: '/statistics',
  /** Pattern for the router; build real paths with `sessionDetailPath`. */
  sessionDetail: '/history/:sessionId',
  settings: '/settings',
  /** What is kept, where, and how to be rid of it. Public: Google reads it too. */
  privacy: '/privacy',
  /** Pattern for the router; build real paths with `drillPath`. */
  drill: '/drill/:sequence',
  /**
   * GG.Typing: the primary typing screen, a full screen of its own outside the
   * application layout. Practice at the root, drills beneath it.
   */
  gg: '/gg',
  /** GG.Typing Quotes: real sentences, typed as they were written. */
  ggQuotes: '/gg/quotes',
  /** GG.Typing Hover Mode: a mistake focuses its word for repetition. */
  ggHover: '/gg/hover',
  /** GG.Typing Syllable Trainer: long words typed as syllables, in rhythm. */
  ggSyllables: '/gg/syllables',
  /** Hover Mode over the typist's Golden Nuggets. */
  ggHoverNuggets: '/gg/hover/nuggets',
  /** Golden Nuggets: words Hover Mode released before they cleared. */
  ggNuggets: '/gg/nuggets',
  /** Pattern for the router; build real paths with `drillPath`. */
  ggDrill: '/gg/drill/:sequence',
  /** Sign in, as it will look: there are no accounts yet, and the page says so. */
  ggSignIn: '/gg/sign-in',
  /** Your own texts: quotes, goals, and the words you actually use. */
  ggTexts: '/gg/texts',
  /** Pattern for the router; build real paths with `textPath`. */
  ggText: '/gg/texts/:textId',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]

/**
 * A session's detail page.
 *
 * The id is encoded: it comes from `crypto.randomUUID` today, but a future
 * source could contain something a URL would mangle.
 */
export const sessionDetailPath = (sessionId: string): string =>
  `/history/${encodeURIComponent(sessionId)}`

/**
 * A drill for one character sequence, on GG.Typing.
 *
 * Encoded: the sequences come from real typed characters, so most are plain
 * letters, but nothing guarantees that and a `/` or `?` would change the route.
 */
export const drillPath = (sequence: string): string =>
  `/gg/drill/${encodeURIComponent(sequence)}`

/**
 * Typing one of your own texts.
 *
 * Encoded like the others: the id is generated, but nothing about a stored id
 * guarantees it is safe in a path.
 */
export const textPath = (textId: string): string => `/gg/texts/${encodeURIComponent(textId)}`

/** The same drill on the classic screen, for direct access while both exist. */
export const classicDrillPath = (sequence: string): string =>
  `/drill/${encodeURIComponent(sequence)}`

/**
 * Where "practice" leads from anywhere in the application.
 *
 * GG.Typing is the primary typing screen. The classic one stays reachable at
 * `ROUTES.practice` — nothing is removed until GG.Typing has replaced it
 * outright — but links to practise go here.
 */
export const PRACTICE_PATH: string = ROUTES.gg
