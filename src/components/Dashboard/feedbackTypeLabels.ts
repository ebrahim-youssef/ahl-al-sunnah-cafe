import type { FeedbackType } from '../../server/cafe'

/** Arabic names of the Feedback Types, as the website shows them. */
export const feedbackTypeLabels: Record<FeedbackType, string> = {
  suggestion: 'اقتراح',
  complaint: 'شكوى',
  general: 'رأي عام',
}
