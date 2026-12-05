import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import type { FeedbackSubmission } from './cafe'
import { getCafe } from './runtime'

/**
 * Stores a Visitor's Feedback. The Café module validates every field (the input is untrusted)
 * and rate-limits by the Visitor IP Cloudflare reports, so this only passes them through and
 * returns the Arabic outcome to show the Visitor.
 */
export const sendFeedback = createServerFn({ method: 'POST' })
  .validator((data: FeedbackSubmission) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; message: string }> => {
    // Cloudflare always sets this in production; without it, all such requests share one limit.
    const visitorIp = getRequestHeader('cf-connecting-ip') ?? 'unknown'
    const { ok, message } = await getCafe().submitFeedback(data, { visitorIp })
    return { ok, message }
  })
