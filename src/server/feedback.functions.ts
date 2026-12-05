import { createServerFn } from '@tanstack/react-start'
import type { FeedbackSubmission } from './cafe'
import { getCafe } from './runtime'

/**
 * Stores a Visitor's Feedback. The Café module validates every field (the input is untrusted),
 * so this only passes it through and returns the Arabic outcome to show the Visitor.
 */
export const sendFeedback = createServerFn({ method: 'POST' })
  .validator((data: FeedbackSubmission) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; message: string }> => {
    const { ok, message } = await getCafe().submitFeedback(data)
    return { ok, message }
  })
