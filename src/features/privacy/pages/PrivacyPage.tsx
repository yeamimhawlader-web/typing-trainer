/**
 * Privacy: what is kept, where, who else handles it, and how to be rid of it.
 *
 * Written to be read rather than to be had. Every sentence is something the
 * application does or does not do, so a change to one of these is a change to
 * this page, in the same commit:
 *
 * - what is stored in the browser, and what an account copies (@core/accounts);
 * - which other companies a visit reaches: see the Content-Security-Policy in
 *   vercel.json, which is the enforced version of the list here;
 * - what deleting an account removes (docs/supabase-setup.sql).
 *
 * Google asks for this page, at a public address, before it will show the
 * application's name on its own sign-in screen. The front page links to it for
 * the same reason.
 */

import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { ROUTES } from '@app/routes.ts'
import { Page } from '@shared/ui'

import styles from './PrivacyPage.module.css'

/** Changed by hand, with the words it dates. */
export const PRIVACY_UPDATED = '7 December 2026'

/** Where questions go. Public, so it asks nobody to publish an address. */
export const CONTACT_URL = 'https://github.com/yeamimhawlader-web/typing-trainer/issues'

const Section = ({ title, children }: { readonly title: string; readonly children: ReactNode }) => (
  <section className={styles.section}>
    <h2 className={styles.heading}>{title}</h2>
    {children}
  </section>
)

export const PrivacyPage = () => (
  <Page title="Privacy" description={`What Hover Typing keeps, and where. Last changed ${PRIVACY_UPDATED}.`}>
    <div className={styles.text}>
      <p className={styles.short}>
        Without an account, everything you type stays in your own browser. With one, a copy of your
        practice is kept so your other browsers have it too, and you can delete it yourself at any
        time. There are no adverts, no trackers, and nothing is sold.
      </p>

      <Section title="If you never sign in">
        <p>
          Your test history, the keystrokes behind your statistics, your Golden Nuggets, your own
          texts and your settings are saved in this browser’s storage. They are not sent to us, and
          we cannot see them.
        </p>
        <p>
          Clearing this site’s data in your browser erases all of it. You can save a copy first, in{' '}
          <Link to={ROUTES.settings}>Settings</Link>, under Your data.
        </p>
      </Section>

      <Section title="If you sign in">
        <p>Signing in is optional. If you do, we keep:</p>
        <ul>
          <li>
            <strong>Who you are:</strong> your email address. If you use Google, also the name,
            profile picture and account number Google gives us. We ask Google for nothing else, and
            never see your password.
          </li>
          <li>
            <strong>Your practice:</strong> your finished tests, including the words in them, your own
            texts, your Golden Nuggets and your settings.
          </li>
          <li>
            <strong>Your sign-ins:</strong> when you signed in, and the IP address and browser it was
            from. Our sign-in provider records this to keep accounts safe.
          </li>
        </ul>
        <p>
          The record of every individual keystroke is never copied. It stays in the browser you typed
          in.
        </p>
        <p>
          We use this to sign you in and to show you your own practice, and for nothing else. Your
          email address is used to send you the sign-in links you ask for. Nobody else using Hover
          Typing can see any of it: there are no public profiles.
        </p>
      </Section>

      <Section title="Who else handles it">
        <ul>
          <li>
            <strong>Vercel</strong> serves this website. Like any web host, it sees the IP address and
            browser of each visit.
          </li>
          <li>
            <strong>Supabase</strong> runs sign-in and stores what an account keeps.
          </li>
          <li>
            <strong>Google</strong>, only if you choose to sign in with it. Your profile picture is
            loaded from Google while you are signed in.
          </li>
        </ul>
        <p>
          They may store this outside the country you live in. We share it with nobody else, unless the
          law requires it.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          We set none. Your practice, your settings and, if you sign in, your sign-in are kept in your
          browser’s storage so that they are there when you come back. Nothing follows you to other
          websites.
        </p>
      </Section>

      <Section title="Deleting it">
        <p>
          Sign in, open <Link to={ROUTES.ggSignIn}>your account</Link>, and choose Delete my account.
          Your sign-in and everything kept with it are removed straight away, and cannot be brought
          back. Our providers may hold a copy in their own backups for a short time after that.
        </p>
        <p>
          What is in your browser is left alone, since it may be the only copy. Clear this site’s data
          to remove that too.
        </p>
        <p>
          We keep an account until you delete it. Nothing is needed from us to see, correct, download
          or delete what it holds, but you can ask, and you can also complain to the data protection
          authority where you live.
        </p>
      </Section>

      <Section title="Children">
        <p>
          Anyone can practise without an account. Please do not make one if you are under 13, or under
          the age your country asks for.
        </p>
      </Section>

      <Section title="Asking, and changes to this page">
        <p>
          Hover Typing is made by one person, in the open. Ask anything on{' '}
          <a href={CONTACT_URL} rel="noreferrer">
            the project’s page
          </a>
          . What you write there is public, so please leave personal details out of it.
        </p>
        <p>If what we keep changes, this page changes with it, and so does the date at the top.</p>
      </Section>
    </div>
  </Page>
)
