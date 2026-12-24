/**
 * The sign-in page in the real shell, end to end in jsdom: reached from the top
 * bar, a form that labels its fields, and — there being no accounts yet — a
 * page that sends nothing anywhere and says so.
 *
 * How it looks (the Tailwind component, the theme's colours on it, the image)
 * is judged in a browser; jsdom applies no stylesheets.
 */

import { act, render, screen, within } from '@testing-library/react'
import { useEffect } from 'react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ROUTES } from '@app/routes.ts'
import { DEFAULT_PREFERENCES } from '@config'
import { NOTHING_SYNCED } from '@core/accounts'
import type { Account, AccountService, AccountState, SyncResult, SyncService } from '@core/accounts'
import { settingsStore } from '@features/settings/state/settings.store.ts'

import { GGLayout } from './layout/GGLayout.tsx'
import { AccountPanel } from '@features/accounts'

import { TopBar } from './components/TopBar/TopBar.tsx'
import {
  ACCOUNT_DELETED,
  ACCOUNT_NOT_DELETED,
  ACCOUNTS_NOT_YET,
  GGSignInPage,
  SIGN_IN_HERO_IMAGE,
} from './pages/GGSignInPage.tsx'
import { removeTheme } from './themes/apply-theme.ts'

/** Where the router is, so a test can see a form that navigated. */
let location = ''
const Where = () => {
  const { pathname, search } = useLocation()
  useEffect(() => {
    location = `${pathname}${search}`
  }, [pathname, search])
  return null
}

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Where />
      <Routes>
        <Route path={ROUTES.gg} element={<GGLayout />}>
          <Route index element={<p>Practice</p>} />
          <Route path={ROUTES.ggSignIn} element={<GGSignInPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  settingsStore.setState({ preferences: DEFAULT_PREFERENCES, status: 'ready' })
})

afterEach(() => {
  vi.restoreAllMocks()
  removeTheme()
})

describe('Sign in', () => {
  it('is reached from the top bar, which marks it as the page you are on', async () => {
    const user = userEvent.setup()
    renderAt(ROUTES.gg)

    const bar = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(bar).getByRole('link', { name: 'Sign in' }))

    expect(location).toBe(ROUTES.ggSignIn)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome' }),
    ).toBeInTheDocument()
    expect(within(bar).getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(document.title).toBe('Sign in · Hover Typing')
  })

  it('labels its fields, so each can be found and filled by name', () => {
    renderAt(ROUTES.ggSignIn)

    expect(screen.getByLabelText('Email Address')).toHaveAttribute(
      'autocomplete',
      'email',
    )
    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'autocomplete',
      'current-password',
    )
    expect(
      screen.getByRole('checkbox', { name: 'Keep me signed in' }),
    ).not.toBeChecked()
  })

  it('shows and hides the password', async () => {
    const user = userEvent.setup()
    renderAt(ROUTES.ggSignIn)
    const password = screen.getByLabelText('Password')

    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('sends nothing when signed in to — not to a server, not into the address — and says accounts are not on yet', async () => {
    const user = userEvent.setup()
    const fetch = vi.spyOn(globalThis, 'fetch')
    // jsdom does not submit forms, so whether the browser would is read off the
    // event, after the page has handled it.
    let submitted: boolean | null = null
    const onSubmit = (event: Event) => {
      submitted = !event.defaultPrevented
    }
    document.addEventListener('submit', onSubmit)
    renderAt(ROUTES.ggSignIn)

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await user.type(screen.getByLabelText('Email Address'), 'typist@example.com')
    await user.type(screen.getByLabelText('Password'), 'hunter2')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))

    document.removeEventListener('submit', onSubmit)
    expect(submitted).toBe(false)
    expect(screen.getByRole('status')).toHaveTextContent(ACCOUNTS_NOT_YET)
    expect(fetch).not.toHaveBeenCalled()
    expect(location).toBe(ROUTES.ggSignIn)
  })

  it('answers every other way in the same, and the notice can be put away', async () => {
    const user = userEvent.setup()
    renderAt(ROUTES.ggSignIn)
    const status = screen.getByRole('status')
    const answered = async (way: HTMLElement) => {
      await user.click(way)
      expect(status).toHaveTextContent(ACCOUNTS_NOT_YET)
      await user.click(within(status).getByRole('button', { name: 'Dismiss' }))
      expect(status).toBeEmptyDOMElement()
    }

    await answered(screen.getByRole('link', { name: 'Reset password' }))
    await answered(screen.getByRole('link', { name: 'Create Account' }))
    expect(location).toBe(ROUTES.ggSignIn)
  })

  it('offers no way in through Google, since there is no project to have registered one', () => {
    renderAt(ROUTES.ggSignIn)

    expect(screen.queryByRole('button', { name: /Continue with Google/ })).toBeNull()
    expect(screen.queryByText('Or continue with')).toBeNull()
  })

  it('shows keycaps beside the form, and no testimonials: there is nobody to quote', () => {
    const { container } = renderAt(ROUTES.ggSignIn)

    const hero = [...container.querySelectorAll<HTMLElement>('[style]')].find(
      (element) => element.style.backgroundImage.includes(SIGN_IN_HERO_IMAGE),
    )
    expect(hero).toBeDefined()
    expect(container.querySelectorAll('img[alt="avatar"]')).toHaveLength(0)
  })
})

/*
 * With a Supabase project configured, the same page is the way in through
 * Google and, once someone is through it, their account. Nothing here reaches
 * a network: the account service is the seam, and these tests stand where the
 * application does — in front of it.
 */
describe('Sign in, with accounts switched on', () => {
  const ACCOUNT: Account = {
    id: 'account-1',
    email: 'typist@example.com',
    name: 'A Typist',
    pictureUrl: null,
  }

  /** An account service that answers, and records what was asked of it. */
  const fakeAccounts = (initial: AccountState, googleOffered = true) => {
    let state = initial
    const listeners = new Set<(state: AccountState) => void>()
    const asked: string[] = []
    /** How the next deletion goes. Nothing happens to the state until it does. */
    let deletion = (): Promise<void> => Promise.resolve()

    const service: AccountService = {
      available: true,
      googleOffered,
      state: () => state,
      subscribe: (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      signInWithEmail: (email, redirectTo) => {
        asked.push(`email:${email}:${redirectTo}`)
        return Promise.resolve()
      },
      signInWithGoogle: (redirectTo) => {
        asked.push(`google:${redirectTo}`)
        return Promise.resolve()
      },
      signOut: () => {
        asked.push('signOut')
        return Promise.resolve()
      },
      deleteAccount: () => {
        asked.push('delete')
        return deletion()
      },
    }

    return {
      service,
      asked,
      onDelete: (how: () => Promise<void>) => {
        deletion = how
      },
      settle: (next: AccountState) => {
        act(() => {
          state = next
          for (const listener of listeners) listener(state)
        })
      },
    }
  }

  const idleSync: SyncService = {
    syncNow: () => Promise.resolve(null),
    syncing: () => false,
    subscribe: () => () => undefined,
  }

  const renderSignIn = (accounts: AccountService) =>
    render(
      <MemoryRouter initialEntries={[ROUTES.ggSignIn]}>
        <Routes>
          <Route path={ROUTES.ggSignIn} element={<GGSignInPage accounts={accounts} />} />
        </Routes>
      </MemoryRouter>,
    )

  it('leaves for Google, and comes back to this page', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    await user.click(screen.getByRole('button', { name: /Continue with Google/ }))

    expect(accounts.asked).toEqual([`google:${window.location.origin}${ROUTES.ggSignIn}`])
  })

  it('keeps Google to itself where the project has not registered a client for it', () => {
    // Switching accounts on does not switch Google on: that is a second job,
    // in a second console, and the link in the email needs none of it. Until
    // it is done the button can only answer "provider is not enabled", so the
    // page offers the one way in that works.
    const accounts = fakeAccounts({ status: 'signed-out' }, false)
    renderSignIn(accounts.service)

    expect(screen.queryByRole('button', { name: /Continue with Google/ })).toBeNull()
    expect(screen.queryByText('Or continue with')).toBeNull()
    expect(screen.getByRole('button', { name: 'Email me a link' })).toBeInTheDocument()
  })

  it('sends a link to the address given, and says to go and look for it', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    await user.type(screen.getByLabelText('Email Address'), 'typist@example.com')
    await user.click(screen.getByRole('button', { name: 'Email me a link' }))

    expect(accounts.asked).toEqual([`email:typist@example.com:${window.location.origin}${ROUTES.ggSignIn}`])
    expect(screen.getByRole('status')).toHaveTextContent('typist@example.com')
  })

  it('asks for an address before sending anything', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    await user.click(screen.getByRole('button', { name: 'Email me a link' }))

    expect(accounts.asked).toEqual([])
    expect(screen.getByRole('status')).toHaveTextContent('email address')
  })

  it('offers no password field, because there is no password', () => {
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument()
  })

  it('offers no separate way to create an account, because the link makes one', () => {
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    // Asking an address for a link is the whole of signing up: there is no
    // second form, and a link called Create Account would go nowhere.
    expect(screen.queryByRole('link', { name: 'Create Account' })).not.toBeInTheDocument()
    expect(screen.getByText(/first time/i)).toBeInTheDocument()
  })

  it('becomes the account the moment the session arrives, without a reload', () => {
    const accounts = fakeAccounts({ status: 'signed-out' })
    renderSignIn(accounts.service)

    accounts.settle({ status: 'signed-in', account: ACCOUNT })

    expect(screen.getByRole('heading', { level: 1, name: 'Your account' })).toBeInTheDocument()
    expect(screen.getByText('A Typist')).toBeInTheDocument()
    expect(screen.getByText('typist@example.com')).toBeInTheDocument()
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument()
    expect(document.title).toBe('Your account · Hover Typing')
  })

  it('asks before signing out, and says what signing out does not do', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-in', account: ACCOUNT })
    render(
      <MemoryRouter initialEntries={[ROUTES.ggSignIn]}>
        <Routes>
          <Route path={ROUTES.ggSignIn} element={<GGSignInPage accounts={accounts.service} />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/Nothing is deleted here, or there/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(accounts.asked).toEqual([])

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(accounts.asked).toEqual(['signOut'])
  })

  it('asks before deleting the account, and a second press of Enter does not do it', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-in', account: ACCOUNT })
    renderSignIn(accounts.service)

    await user.click(screen.getByRole('button', { name: 'Delete my account' }))
    // Focus is on Cancel, so the reflex press is the safe one.
    await user.keyboard('{Enter}')

    expect(accounts.asked).toEqual([])
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeInTheDocument()
  })

  it('deletes the account, and says so where the form comes back', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-in', account: ACCOUNT })
    accounts.onDelete(() => {
      accounts.settle({ status: 'signed-out' })
      return Promise.resolve()
    })
    renderSignIn(accounts.service)

    await user.click(screen.getByRole('button', { name: 'Delete my account' }))
    await user.click(screen.getByRole('button', { name: 'Delete it' }))

    expect(accounts.asked).toEqual(['delete'])
    expect(await screen.findByText(ACCOUNT_DELETED)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Email me a link' })).toBeInTheDocument()
  })

  it('says the account is still there when it could not be deleted, and offers it again', async () => {
    const user = userEvent.setup()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const accounts = fakeAccounts({ status: 'signed-in', account: ACCOUNT })
    accounts.onDelete(() => Promise.reject(new Error('offline')))
    renderSignIn(accounts.service)

    await user.click(screen.getByRole('button', { name: 'Delete my account' }))
    await user.click(screen.getByRole('button', { name: 'Delete it' }))

    expect(await screen.findByText(ACCOUNT_NOT_DELETED)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Your account' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Delete my account' })).toBeInTheDocument()
    warn.mockRestore()
  })

  it('links to what an account keeps, before anybody makes one', () => {
    renderSignIn(fakeAccounts({ status: 'signed-out' }).service)

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', ROUTES.privacy)
  })

  it('says who is signed in, in the bar, where "Sign in" was', () => {
    const accounts = fakeAccounts({ status: 'signed-in', account: { ...ACCOUNT, name: 'A Typist' } })
    render(
      <MemoryRouter>
        <TopBar
          accounts={accounts.service}
          themesOpen={false}
          onOpenThemes={() => undefined}
          themesButtonRef={null}
        />
      </MemoryRouter>,
    )

    const bar = screen.getByRole('navigation', { name: 'Main' })
    expect(within(bar).getByRole('link', { name: 'Your account' })).toHaveTextContent('A')
    expect(within(bar).queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('says nothing about syncing until a round finishes, then what it moved', async () => {
    const user = userEvent.setup()
    const accounts = fakeAccounts({ status: 'signed-in', account: ACCOUNT })
    let announce: (result: SyncResult | null, error: Error | null) => void = () => undefined
    const sync: SyncService = {
      ...idleSync,
      subscribe: (listener) => {
        announce = listener
        return () => undefined
      },
    }

    render(
      <MemoryRouter>
        <AccountPanel account={ACCOUNT} onSignOut={() => undefined} onDelete={() => Promise.resolve()} sync={sync} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    await user.click(screen.getByRole('button', { name: 'Sync now' }))
    expect(screen.getByRole('button', { name: 'Syncing…' })).toBeDisabled()

    act(() => {
      announce({ ...NOTHING_SYNCED, sessionsUp: 1, sessionsDown: 2 }, null)
    })
    expect(screen.getByRole('status')).toHaveTextContent('1 test sent, 2 tests brought back.')

    act(() => {
      announce(null, new Error('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('Nothing was lost')
    expect(accounts.asked).toEqual([])
  })
})

/*
 * Coming back from a sign-in that did not finish.
 *
 * Google and the emailed link both leave this page and return to it, and when
 * either fails the only thing that comes back is a reason in the address bar.
 * The page has to read it. These drive the real thing: the address is changed
 * the way a redirect changes it, and the page is rendered against it.
 */
describe('Sign in, coming back from a sign-in that failed', () => {
  const at = (query: string): void => {
    window.history.replaceState(null, '', `${ROUTES.ggSignIn}${query}`)
  }

  beforeEach(() => {
    at('')
  })

  afterEach(() => {
    at('')
  })

  /*
   * One state object and one service, not a fresh one per call. React compares
   * what the account service hands back with what it handed back last time, so
   * a new object each call is a change each call -- and renders without end.
   * See the same note on UNAVAILABLE in core/accounts/service.ts.
   */
  const SIGNED_OUT: AccountState = { status: 'signed-out' }
  const ACCOUNTS_ON: AccountService = {
    available: true,
    googleOffered: true,
    state: () => SIGNED_OUT,
    subscribe: () => () => undefined,
    signInWithEmail: () => Promise.resolve(),
    signInWithGoogle: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    deleteAccount: () => Promise.resolve(),
  }

  const show = () =>
    render(
      <MemoryRouter initialEntries={[ROUTES.ggSignIn]}>
        <Routes>
          <Route
            path={ROUTES.ggSignIn}
            element={<GGSignInPage accounts={ACCOUNTS_ON} />}
          />
        </Routes>
      </MemoryRouter>,
    )

  it('says the sign-in was cancelled, rather than showing an empty form', () => {
    at('?error=access_denied&error_description=The+user+denied+the+request')

    show()

    // On screen at the first render: there is no frame of blank form first.
    expect(screen.getByRole('status')).toHaveTextContent(/cancelled/i)
    expect(screen.getByRole('status')).toHaveTextContent(/this browser/i)
  })

  it('tells someone with a stale email link to ask for a fresh one', () => {
    at('?error=access_denied&error_code=otp_expired')

    show()

    expect(screen.getByRole('status')).toHaveTextContent(/expired/i)
  })

  it('takes the reason off the address, so a reload does not say it again', () => {
    at('?error=access_denied&error_code=otp_expired')

    show()

    expect(window.location.search).toBe('')
  })

  it('says nothing at all when the address carries no failure', () => {
    at('?code=an-authorisation-code')

    show()

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('lets the typist dismiss it', async () => {
    const user = userEvent.setup()
    at('?error=access_denied')

    show()
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
