import type { FeedbackFormData } from '../types'

/**
 * Placeholder feedback service.
 * Connect this to a real Backend API later.
 * Replace FEEDBACK_ENDPOINT with your API URL when ready.
 */
const FEEDBACK_ENDPOINT = ''

export interface FeedbackSubmitResult {
  ok: boolean
  message: string
}

export async function submitFeedback(data: FeedbackFormData): Promise<FeedbackSubmitResult> {
  if (!FEEDBACK_ENDPOINT) {
    return {
      ok: false,
      message: 'خدمة استقبال الرسائل غير متصلة حاليًا. يرجى المحاولة لاحقًا أو التواصل مباشرة مع الكافيه.',
    }
  }

  const response = await fetch(FEEDBACK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Feedback submit failed')
  }

  return { ok: true, message: 'تم إرسال رسالتك بنجاح. شكرًا لمشاركتنا رأيك.' }
}
