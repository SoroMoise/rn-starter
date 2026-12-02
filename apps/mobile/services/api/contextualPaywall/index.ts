import { crashlyticsService } from '@/services/api/crashlyticsService'
import { remoteTuning } from '@/services/api/remoteTuning'
import { engagementStorage } from '@/services/storage/domains/engagement'
import { promoCoordinator } from '@/services/promo/promoCoordinator'
import { sessionSignals } from '@/services/promo/sessionSignals'
import {
  evaluateContextualPaywall,
  type ContextualPaywallDecision,
} from '@/services/api/contextualPaywall/policy'

export const contextualPaywallService = {
  resetSession(): void {
    promoCoordinator.resetSession()
  },

  evaluate({
    isPremium,
    isOnboardingCompleted,
    now,
  }: {
    isPremium: boolean
    isOnboardingCompleted: boolean
    now: number
  }): ContextualPaywallDecision {
    return evaluateContextualPaywall({
      isPremium,
      isOnboardingCompleted,
      sessionCount: engagementStorage.getSessionCount(),
      totalActions: engagementStorage.getActionCount(),
      contextualShownCount: engagementStorage.getContextualShownCount(),
      lastContextualPaywallAt: engagementStorage.getLastContextualPaywallAt(),
      shownThisSession: promoCoordinator.autoPromoShown(),
      hadFriction: sessionSignals.hadFriction(),
      tuning: remoteTuning.contextualPaywall(),
      now,
    })
  },

  recordShown(now: number): void {
    try {
      engagementStorage.setLastContextualPaywallAt(now)
      engagementStorage.incrementContextualShownCount()
    } catch (err) {
      void crashlyticsService.recordError(err, { source: 'contextual_paywall_record_shown' })
    }
    promoCoordinator.markAutoPromoShown()
  },
}
