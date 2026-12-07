import type { RatingMoment } from '@/constants/rating'
import { getIsOnline } from '@/hooks/useNetworkStatus'
import { analyticsService } from '@/services/api/analyticsService'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import { isNativeReviewAvailable, requestNativeReview } from '@/services/api/ratingService'
import { remoteTuning } from '@/services/api/remoteTuning'
import { evaluateReviewRequest, type ReviewRequestDecision } from '@/services/api/reviewPolicy'
import { promoCoordinator } from '@/services/promo/promoCoordinator'
import { sessionSignals } from '@/services/promo/sessionSignals'
import { adsStorage } from '@/services/storage/domains/ads'
import { engagementStorage } from '@/services/storage/domains/engagement'
import { reviewStorage } from '@/services/storage/domains/review'
import { useCallback } from 'react'

const DAY_MS = 24 * 60 * 60 * 1000

export function useRatingPrompt() {
  const maybeAskForRating = useCallback(
    async ({ moment }: { moment: RatingMoment }): Promise<ReviewRequestDecision | null> => {
      try {
        const nativeReviewAvailable = await isNativeReviewAvailable()
        const now = Date.now()
        const installDate = engagementStorage.getInstallDate()
        const daysSinceInstall = installDate === null ? 0 : Math.floor((now - installDate) / DAY_MS)
        const sessionCount = engagementStorage.getSessionCount()
        const totalActions = engagementStorage.getActionCount()

        const decision = evaluateReviewRequest({
          moment,
          nativeReviewAvailable,
          optedOut: reviewStorage.isOptedOut(),
          requestCount: reviewStorage.getRequestCount(),
          lastRequestAt: reviewStorage.getLastRequestAt(),
          unseenCount: reviewStorage.getUnseenCount(),
          lastUnseenAt: reviewStorage.getLastUnseenAt(),
          daysSinceInstall,
          sessionCount,
          totalActions,
          lastAdShownAt: adsStorage.getAdLastShown(),
          canPresentAutoPromo: promoCoordinator.canPresentAutoPromo(),
          hadFriction: sessionSignals.hadFriction(),
          isOnline: getIsOnline(),
          tuning: remoteTuning.review(),
          now,
        })

        const context = {
          moment,
          action_count: totalActions,
          session_count: sessionCount,
          days_since_install: daysSinceInstall,
        }

        if (!decision.show) {
          const frictionReason =
            decision.reason === 'friction' ? sessionSignals.frictionReason() : null
          analyticsService.track('rating_ask_suppressed', {
            ...context,
            reason: decision.reason,
            ...(frictionReason && { friction_reason: frictionReason }),
          })
          return decision
        }

        promoCoordinator.markAutoPromoShown()
        reviewStorage.setArmed(false)
        const result = await requestNativeReview()
        if (result === 'displayed') {
          analyticsService.track('rating_ask_shown', {
            ...context,
            request_index: decision.requestIndex,
          })
          reviewStorage.recordRequest({ index: decision.requestIndex, at: now })
          return decision
        }
        analyticsService.track('rating_ask_unseen', {
          ...context,
          request_index: decision.requestIndex,
          result,
        })
        promoCoordinator.releaseAutoPromo()
        if (result === 'app_backgrounded') reviewStorage.setArmed(true)
        else reviewStorage.recordUnseen({ at: now })
        return decision
      } catch (err) {
        crashlyticsService.recordError(err, { source: 'useRatingPrompt.maybeAskForRating' })
        return null
      }
    },
    []
  )

  return { maybeAskForRating }
}
