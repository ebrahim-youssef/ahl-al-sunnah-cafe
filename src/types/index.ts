export type FeedbackType = 'suggestion' | 'complaint' | 'review'

export interface FeedbackFormData {
  type: FeedbackType
  name: string
  phone: string
  rating: number
  message: string
}
