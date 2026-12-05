import { describe, expect, it } from 'vitest'
import { createTestCafe, days, minutes } from './support/test-cafe'

const SETUP_CODE = 'test-setup-code'
const owner = { email: 'owner@example.com', password: 'correct horse battery' }

describe('Owner Setup', () => {
  it('is open while no Owner exists and succeeds with the Setup Code', async () => {
    const { cafe } = createTestCafe()
    expect(await cafe.isOwnerSetupOpen()).toBe(true)

    const result = await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })

    expect(result.ok).toBe(true)
    expect(await cafe.isOwnerSetupOpen()).toBe(false)
  })

  it('fails without the correct Setup Code and stays open', async () => {
    const { cafe } = createTestCafe()

    for (const setupCode of ['wrong-code', '']) {
      expect(await cafe.performOwnerSetup({ setupCode, ...owner })).toEqual({ ok: false, message: 'رمز الإعداد غير صحيح' })
    }

    expect(await cafe.isOwnerSetupOpen()).toBe(true)
  })

  it('refuses an invalid email or a password shorter than 8 characters, and stays open', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.performOwnerSetup({ setupCode: SETUP_CODE, email: 'not-an-email', password: owner.password })).toEqual({
      ok: false,
      message: 'البريد الإلكتروني غير صحيح',
    })
    expect(await cafe.performOwnerSetup({ setupCode: SETUP_CODE, email: owner.email, password: '1234567' })).toEqual({
      ok: false,
      message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
    })
    expect(await cafe.isOwnerSetupOpen()).toBe(true)
  })

  it('is refused once an Owner exists, even with the Setup Code', async () => {
    const { cafe } = createTestCafe()
    await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })

    const second = await cafe.performOwnerSetup({ setupCode: SETUP_CODE, email: 'intruder@example.com', password: 'another password' })

    expect(second).toEqual({ ok: false, message: 'تم إعداد حساب المالك بالفعل' })
  })
})

describe('Sign In', () => {
  it('with the correct credentials opens a session that resolves to the Owner', async () => {
    const { cafe } = createTestCafe()
    await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })

    const result = await cafe.signIn({ email: '  Owner@Example.com ', password: owner.password })

    if (!result.ok) throw new Error(result.message)
    expect(await cafe.resolveSession(result.session.token)).toEqual({ email: 'owner@example.com' })
  })

  it('with a wrong password, an unknown email, or before Owner Setup gives the same generic Arabic error', async () => {
    const { cafe } = createTestCafe()
    const generic = { ok: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }
    expect(await cafe.signIn(owner)).toEqual(generic)

    await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })

    expect(await cafe.signIn({ email: owner.email, password: 'wrong password' })).toEqual(generic)
    expect(await cafe.signIn({ email: 'someone@example.com', password: owner.password })).toEqual(generic)
  })

  it('does not resolve an unknown session token', async () => {
    const { cafe } = createTestCafe()
    await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })

    expect(await cafe.resolveSession('not-a-real-token')).toBeNull()
    expect(await cafe.resolveSession('')).toBeNull()
  })
})

describe('Owner session', () => {
  async function signedIn() {
    const { cafe, clock } = createTestCafe({ now: '2026-03-01T12:00:00Z' })
    await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })
    const result = await cafe.signIn(owner)
    if (!result.ok) throw new Error(result.message)
    return { cafe, clock, session: result.session }
  }

  it('lasts 30 days and expires afterwards', async () => {
    const { cafe, clock, session } = await signedIn()
    expect(session.expiresAt).toEqual(new Date('2026-03-31T12:00:00Z'))

    clock.advance(days(30) - minutes(1))
    expect(await cafe.resolveSession(session.token)).toEqual({ email: owner.email })

    clock.advance(minutes(1))
    expect(await cafe.resolveSession(session.token)).toBeNull()
  })

  it('ends on Sign Out, leaving the Owner’s other sessions signed in', async () => {
    const { cafe, session } = await signedIn()
    const otherDevice = await cafe.signIn(owner)
    if (!otherDevice.ok) throw new Error(otherDevice.message)

    await cafe.signOut(session.token)

    expect(await cafe.resolveSession(session.token)).toBeNull()
    expect(await cafe.resolveSession(otherDevice.session.token)).toEqual({ email: owner.email })
  })
})
