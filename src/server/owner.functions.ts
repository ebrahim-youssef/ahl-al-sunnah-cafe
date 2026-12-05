import { createServerFn } from '@tanstack/react-start'
import { clearSessionCookie, readSessionToken, requireOwner, setSessionCookie } from './owner-auth'
import { getCafe } from './runtime'

const text = (value: unknown) => (typeof value === 'string' ? value : '')

/** Where `/admin` should send the browser: Owner Setup, sign-in, or the Dashboard. UX only. */
export const getAdminGate = createServerFn({ method: 'GET' }).handler(async () => {
  const cafe = getCafe()
  if (await cafe.isOwnerSetupOpen()) return { setupOpen: true, owner: null }
  return { setupOpen: false, owner: await cafe.resolveSession(readSessionToken()) }
})

/** Owner Setup, then signs the new Owner in on this device. */
export const performOwnerSetup = createServerFn({ method: 'POST' })
  .validator((data: { setupCode: string; email: string; password: string }) => ({
    setupCode: text(data?.setupCode),
    email: text(data?.email),
    password: text(data?.password),
  }))
  .handler(async ({ data }) => {
    const cafe = getCafe()
    const setup = await cafe.performOwnerSetup(data)
    if (!setup.ok) return setup
    const signIn = await cafe.signIn(data)
    if (signIn.ok) setSessionCookie(signIn.session)
    return { ok: true as const }
  })

export const signIn = createServerFn({ method: 'POST' })
  .validator((data: { email: string; password: string }) => ({ email: text(data?.email), password: text(data?.password) }))
  .handler(async ({ data }) => {
    const result = await getCafe().signIn(data)
    if (!result.ok) return result
    setSessionCookie(result.session)
    return { ok: true as const }
  })

/** Sign Out: ends this device's session. */
export const signOut = createServerFn({ method: 'POST' }).handler(async () => {
  await getCafe().signOut(readSessionToken())
  clearSessionCookie()
})

/** The signed-in Owner, for the Dashboard shell. Refuses everyone else. */
export const getSignedInOwner = createServerFn({ method: 'GET' })
  .middleware([requireOwner])
  .handler(({ context }) => context.owner)
