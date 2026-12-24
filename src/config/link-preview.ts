/**
 * What a pasted link to the site shows: a name, a line and a picture.
 *
 * Chat and social sites fetch the page without running it, so this has to be in
 * the HTML that is served rather than drawn by the application. It is put there
 * as the site is built (see vite.config.ts).
 *
 * The picture's address has to be a whole one, with the domain in it, and the
 * domain is going to change. So it is not written here: Vercel says at build
 * time which address the project is served from, and a custom domain becomes
 * that address the moment it is connected. The next deployment after that has
 * the right one in it, with nothing here to remember.
 *
 * No address for the page itself is given. Every page is served this same HTML,
 * so one would tell everybody that a link to Hover Mode is a link to the front
 * page.
 */

/** Where the site is, for a build made anywhere but Vercel. */
const FALLBACK_ORIGIN = 'https://typing-trainer-1bvi.vercel.app'

const TITLE = 'Hover Typing'
const DESCRIPTION = 'Practise where your hands slow down, on the words you actually type.'

/** In public/, and the size the sites that show it ask for. */
export const PREVIEW_IMAGE = { path: '/link-preview.png', width: 1200, height: 630 } as const

export const siteOrigin = (environment: Readonly<Record<string, string | undefined>>): string => {
  // Given without a scheme: `hovertyping.com`.
  const host = environment['VERCEL_PROJECT_PRODUCTION_URL']?.trim()
  return host === undefined || host === '' ? FALLBACK_ORIGIN : `https://${host}`
}

/** One `<meta>` each, as its attributes. */
export const linkPreviewTags = (origin: string): Record<string, string>[] => [
  { property: 'og:type', content: 'website' },
  { property: 'og:site_name', content: TITLE },
  { property: 'og:title', content: TITLE },
  { property: 'og:description', content: DESCRIPTION },
  { property: 'og:image', content: `${origin}${PREVIEW_IMAGE.path}` },
  { property: 'og:image:width', content: String(PREVIEW_IMAGE.width) },
  { property: 'og:image:height', content: String(PREVIEW_IMAGE.height) },
  { property: 'og:image:alt', content: `${TITLE}. ${DESCRIPTION}` },
  // The large picture, rather than a thumbnail beside the text.
  { name: 'twitter:card', content: 'summary_large_image' },
]
