import { count } from 'drizzle-orm'
import { feedback } from '../schema'
import type { CafeContext } from './context'
import type { FeedbackType } from './feedback'

export type Star = 1 | 2 | 3 | 4 | 5

/**
 * All-time statistics over every stored Feedback, shown on the Dashboard Overview.
 * Deleted Feedback is gone (hard delete), so it is never counted. Hidden Feedback still counts.
 */
export interface FeedbackStatistics {
  total: number
  /** Mean Rating over Feedback that has one; null when none has. Not rounded. */
  averageRating: number | null
  /** How many Feedback carry a Rating. */
  ratedCount: number
  /** How many Feedback got each number of stars. Unrated Feedback is not in here. */
  perStar: Record<Star, number>
  perType: Record<FeedbackType, number>
}

export function feedbackStatisticsOperations({ db }: CafeContext) {
  return {
    async getFeedbackStatistics(): Promise<FeedbackStatistics> {
      const groups = await db
        .select({ type: feedback.type, rating: feedback.rating, count: count() })
        .from(feedback)
        .groupBy(feedback.type, feedback.rating)

      const statistics: FeedbackStatistics = {
        total: 0,
        averageRating: null,
        ratedCount: 0,
        perStar: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        perType: { suggestion: 0, complaint: 0, general: 0 },
      }
      let ratingSum = 0
      for (const group of groups) {
        statistics.total += group.count
        statistics.perType[group.type] += group.count
        if (group.rating === null) continue
        statistics.perStar[group.rating as Star] += group.count
        statistics.ratedCount += group.count
        ratingSum += group.rating * group.count
      }
      if (statistics.ratedCount > 0) statistics.averageRating = ratingSum / statistics.ratedCount
      return statistics
    },
  }
}
