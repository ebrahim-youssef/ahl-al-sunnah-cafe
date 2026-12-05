import { feedback, feedbackTypes } from '../schema'
import type { CafeContext } from './context'
import { feedbackRateLimiter, RATE_LIMITED_MESSAGE } from './feedback-rate-limit'

/** `suggestion` (اقتراح), `complaint` (شكوى) or `general` (رأي عام, General Feedback). */
export type FeedbackType = (typeof feedbackTypes)[number]

/**
 * What a Visitor sends from the Feedback form. It arrives untrusted from the network, so
 * `submitFeedback` checks every field itself rather than trusting these types.
 */
export interface FeedbackSubmission {
  type: FeedbackType
  message: string
  name?: string
  phone?: string
  /** 1 to 5 stars; required for General Feedback. */
  rating?: number | null
  /** Only counts for General Feedback. */
  publishingConsent?: boolean
}

export interface StoredFeedback {
  id: number
  type: FeedbackType
  rating: number | null
  message: string
  /** '' when the Visitor gave none. */
  name: string
  /** '' when the Visitor gave none. */
  phone: string
  publishingConsent: boolean
  hidden: boolean
  createdAt: Date
}

/** Where a submission came from. */
export interface FeedbackOrigin {
  /** From Cloudflare's `cf-connecting-ip` header. Only a keyed hash of it is ever stored. */
  visitorIp: string
}

/** `message` is Arabic text to show the Visitor either way. */
export type SubmitFeedbackResult =
  | { ok: true; message: string; feedback: StoredFeedback }
  | { ok: false; message: string }

export const MESSAGE_MIN_LENGTH = 10
export const MESSAGE_MAX_LENGTH = 1000
export const NAME_MAX_LENGTH = 100

export function feedbackOperations(ctx: CafeContext) {
  const { db, clock } = ctx
  const rateLimiter = feedbackRateLimiter(ctx)
  return {
    /**
     * Validates a Visitor's Feedback and stores it, or refuses it with an Arabic message.
     * With an `origin`, at most 3 Feedback per Visitor IP are accepted in any 10 minutes.
     * The server function always passes one; leaving it out (e.g. to arrange test data)
     * skips the rate limit.
     */
    async submitFeedback(submission: FeedbackSubmission, origin?: FeedbackOrigin): Promise<SubmitFeedbackResult> {
      const { type } = submission
      if (!feedbackTypes.includes(type)) return refuse('يرجى اختيار نوع الرسالة: اقتراح أو شكوى أو رأي عام.')

      const message = asText(submission.message)
      if (!message) return refuse('يرجى كتابة رسالتك قبل الإرسال.')
      if (message.length < MESSAGE_MIN_LENGTH) return refuse('يرجى كتابة رسالة أوضح (10 أحرف على الأقل).')
      if (message.length > MESSAGE_MAX_LENGTH) return refuse('الرسالة طويلة جدًا (1000 حرف كحد أقصى).')

      const name = asText(submission.name)
      if (name.length > NAME_MAX_LENGTH) return refuse('الاسم طويل جدًا (100 حرف كحد أقصى).')

      const phone = toWesternDigits(asText(submission.phone))
      if (phone && !isPhoneNumber(phone)) return refuse('يرجى إدخال رقم هاتف صحيح أو ترك الحقل فارغًا.')

      const rating = submission.rating ?? null
      const ratingIsValid = rating === null ? type !== 'general' : Number.isInteger(rating) && rating >= 1 && rating <= 5
      if (!ratingIsValid) return refuse('يرجى اختيار تقييم من 1 إلى 5 نجوم.')

      const limit = origin ? await rateLimiter.check(origin.visitorIp) : null
      if (limit && !limit.allowed) return refuse(RATE_LIMITED_MESSAGE)

      const insertFeedback = db
        .insert(feedback)
        .values({
          type,
          rating,
          message,
          name,
          phone,
          // The form only offers Publishing Consent for General Feedback; ignore it on other types.
          publishingConsent: type === 'general' && submission.publishingConsent === true,
          createdAt: clock(),
        })
        .returning()
      const [[stored]] = limit
        ? await db.batch([insertFeedback, rateLimiter.recordStatement(limit.ipHash)])
        : [await insertFeedback]
      return { ok: true, message: 'تم إرسال رسالتك بنجاح. شكرًا لمشاركتنا رأيك.', feedback: stored }
    },
  }
}

const refuse = (message: string): SubmitFeedbackResult => ({ ok: false, message })

/** Trimmed text, or '' for anything that is not a string. */
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits become 0-9, as Visitors' keyboards may type either. */
const toWesternDigits = (text: string) => text.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf))

/** Digits with optional spaces or dashes and an optional leading +, holding 8 to 15 digits. */
const isPhoneNumber = (phone: string) => {
  if (!/^\+?[0-9][0-9\s-]*$/.test(phone)) return false
  const digits = phone.replace(/\D/g, '').length
  return digits >= 8 && digits <= 15
}
