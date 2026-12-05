import { count, eq } from 'drizzle-orm'
import { OWNER_ID, owner, ownerSession } from '../schema'
import type { CafeContext } from './context'
import { hashPassword, randomHex, secretsMatch, sha256Hex } from './owner-crypto'

export interface OwnerSetupInput {
  setupCode: string
  email: string
  password: string
}

export interface SignInInput {
  email: string
  password: string
}

/** A signed-in device. The token goes in the session cookie; only its hash is stored. */
export interface OwnerSession {
  token: string
  expiresAt: Date
}

/** What a resolved session tells the adapters about who is signed in. */
export interface SignedInOwner {
  email: string
}

export type OwnerSetupResult = { ok: true } | { ok: false; message: string }
export type SignInResult = { ok: true; session: OwnerSession } | { ok: false; message: string }

const SETUP_CLOSED = 'تم إعداد حساب المالك بالفعل'
const WRONG_SETUP_CODE = 'رمز الإعداد غير صحيح'
/** One message for every sign-in failure, so it never reveals whether the email was right. */
const WRONG_CREDENTIALS = 'البريد الإلكتروني أو كلمة المرور غير صحيحة'

export const MIN_PASSWORD_LENGTH = 8
export const PASSWORD_TOO_SHORT = `كلمة المرور يجب أن تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل`

const normalizeEmail = (email: string) => email.trim().toLowerCase()

export function ownerOperations({ db, clock, secrets }: CafeContext) {
  async function ownerExists() {
    const [{ n }] = await db.select({ n: count() }).from(owner)
    return n > 0
  }

  async function startSession(): Promise<OwnerSession> {
    const token = randomHex(32)
    const createdAt = clock()
    const expiresAt = new Date(createdAt.getTime() + SESSION_LIFETIME_MS)
    await db.insert(ownerSession).values({ tokenHash: await sha256Hex(token), ownerId: OWNER_ID, createdAt, expiresAt })
    return { token, expiresAt }
  }

  return {
    /** True while no Owner exists, so the Owner Setup screen may be shown. */
    async isOwnerSetupOpen(): Promise<boolean> {
      return !(await ownerExists())
    },

    /** Creates the Owner once, guarded by the Setup Code (ADR 0003). */
    async performOwnerSetup(input: OwnerSetupInput): Promise<OwnerSetupResult> {
      if (await ownerExists()) return { ok: false, message: SETUP_CLOSED }
      if (!secrets.setupCode || !(await secretsMatch(input.setupCode, secrets.setupCode))) {
        return { ok: false, message: WRONG_SETUP_CODE }
      }
      const email = normalizeEmail(input.email)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'البريد الإلكتروني غير صحيح' }
      if (input.password.length < MIN_PASSWORD_LENGTH) return { ok: false, message: PASSWORD_TOO_SHORT }
      const salt = randomHex(16)
      const created = await db
        .insert(owner)
        .values({
          id: OWNER_ID,
          email,
          passwordHash: await hashPassword(input.password, salt),
          salt,
          passwordChangedAt: clock(),
        })
        // Two simultaneous setups: the singleton id lets only the first one in.
        .onConflictDoNothing()
        .returning({ id: owner.id })
      if (created.length === 0) return { ok: false, message: SETUP_CLOSED }
      return { ok: true }
    },

    /** Opens a session lasting SESSION_LIFETIME_MS when the email and password are the Owner's. */
    async signIn(input: SignInInput): Promise<SignInResult> {
      const [row] = await db.select().from(owner).where(eq(owner.id, OWNER_ID))
      if (!row) return { ok: false, message: WRONG_CREDENTIALS }
      // Hash even when the email is wrong, so both failures take the same time.
      const passwordHash = await hashPassword(input.password, row.salt)
      const emailMatches = normalizeEmail(input.email) === row.email
      if (!(await secretsMatch(passwordHash, row.passwordHash)) || !emailMatches) {
        return { ok: false, message: WRONG_CREDENTIALS }
      }
      return { ok: true, session: await startSession() }
    },

    /** The signed-in Owner for a session token, or null if it is unknown or expired. */
    async resolveSession(token: string): Promise<SignedInOwner | null> {
      if (!token) return null
      const tokenHash = await sha256Hex(token)
      const [row] = await db
        .select({ email: owner.email, expiresAt: ownerSession.expiresAt })
        .from(ownerSession)
        .innerJoin(owner, eq(owner.id, ownerSession.ownerId))
        .where(eq(ownerSession.tokenHash, tokenHash))
      if (!row) return null
      if (row.expiresAt.getTime() <= clock().getTime()) {
        await db.delete(ownerSession).where(eq(ownerSession.tokenHash, tokenHash))
        return null
      }
      return { email: row.email }
    },

    /** Ends the session of this token (the Owner's other devices stay signed in). */
    async signOut(token: string): Promise<void> {
      if (!token) return
      await db.delete(ownerSession).where(eq(ownerSession.tokenHash, await sha256Hex(token)))
    },
  }
}

/** How long a session stays signed in: 30 days from sign-in. */
export const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000
