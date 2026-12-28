/**
 * How one page gives way to the next.
 *
 * Page changes used to go through the browser's view transition: the browser
 * photographed the whole window, the router rendered the new page, and the
 * first picture faded into the second over 280ms. In use it felt sloppy, for
 * two reasons that were seen on the live site:
 *
 * - The photograph is a still. While it covered the window, the new page's
 *   code was often still downloading (pages arrive a chunk at a time, see
 *   app/pages.tsx), so the screen froze, ignored clicks, and only then began
 *   to fade.
 * - The top bar was in the photograph. Its glass marker had already moved to
 *   the new tab underneath, so for a quarter of a second the marker showed
 *   under both tabs at once, one fading out over the other.
 *
 * Now the top bar is never photographed and never fades: it stays live, and
 * its marker slides on its own. Only the page under it changes, and the new
 * page fades in quickly from where the old one was cut. Every page's code is
 * also fetched in the background soon after the site opens (app/pages.tsx),
 * so there is no wait for it.
 *
 * Not every route change is a change of page:
 *
 * - The typing screens the mode selector moves between — ordinary practice,
 *   Quotes, Hover Mode, the Syllable Trainer, Hover Mode over Golden Nuggets — are
 *   routes, but moving between them plays the branch unfold, carried across
 *   the change on purpose. Fading over that would hide it.
 * - A page into itself has nothing to fade.
 * - Anyone who has asked their system for less motion gets the cut.
 */

import { ROUTES } from '@app/routes.ts'

/** The screens the mode selector moves between, which carry their own motion across the change. */
const MODE_SCREENS: ReadonlySet<string> = new Set([
  ROUTES.gg,
  ROUTES.ggQuotes,
  ROUTES.ggHover,
  ROUTES.ggSyllables,
  ROUTES.ggHoverNuggets,
])

const trimmed = (path: string): string => (path.length > 1 ? path.replace(/\/+$/, '') : path)

export const fadesBetween = (from: string, to: string, reducedMotion: boolean): boolean => {
  if (reducedMotion) return false
  const before = trimmed(from)
  const after = trimmed(to)
  if (before === after) return false
  return !(MODE_SCREENS.has(before) && MODE_SCREENS.has(after))
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export const asksForLessMotion = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION).matches

/** How long the new page takes to come in. Short: it should read as arriving, not as a wait. */
export const PAGE_FADE_MS = 160

/**
 * Fades `element` in, for a page that has just replaced another.
 *
 * Opacity only, so it runs on the compositor and nothing reflows. Where the
 * browser has no Web Animations, the page simply appears.
 */
export const fadeInPage = (element: Element | null): void => {
  if (element === null || typeof element.animate !== 'function') return
  element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: PAGE_FADE_MS, easing: 'ease-out' })
}
