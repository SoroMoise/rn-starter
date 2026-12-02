import type { PaywallSource } from '@/constants/purchases'
import { analyticsService, type PaywallExit } from '@/services/api/analyticsService'
import { engagementService } from '@/services/api/engagementService'
import { engagementStorage } from '@/services/storage/domains/engagement'
import type { OfferingPlan, PlanPeriod } from '@/utils/offerings'

export type ConversionContext = {
  paywall_count: number
  total_actions: number
}

export const paywallAnalytics = {
  async trackShown({
    source,
    offeringId,
    plans,
    defaultPlan,
  }: {
    source: PaywallSource
    offeringId: string
    plans: OfferingPlan[]
    defaultPlan: OfferingPlan | null
  }): Promise<void> {
    const paywallCount = await engagementService.incrementPaywallCount()

    analyticsService.track('paywall_shown', {
      source,
      offering_id: offeringId,
      paywall_count: paywallCount,
      has_trial_offer: plans.some((plan) => plan.hasTrial),
      total_actions: engagementStorage.getActionCount(),
      ...(defaultPlan && {
        default_plan: defaultPlan.period,
        default_price: defaultPlan.pkg.product.price,
        currency: defaultPlan.pkg.product.currencyCode,
      }),
    })
  },

  trackDismissed({
    source,
    how,
    openedAtMs,
    selectedPlan,
    lifetimeOfferShown,
  }: {
    source: PaywallSource
    how: PaywallExit
    openedAtMs: number
    selectedPlan: PlanPeriod | null
    lifetimeOfferShown: boolean
  }): void {
    analyticsService.track('paywall_dismissed', {
      source,
      how,
      time_on_paywall_s: Math.round((Date.now() - openedAtMs) / 1000),
      selected_plan: selectedPlan ?? 'none',
      lifetime_offer_shown: lifetimeOfferShown,
    })
  },

  trackLifetimeOfferShown({ source, plan }: { source: PaywallSource; plan: OfferingPlan }): void {
    analyticsService.track('paywall_lifetime_offer_shown', {
      source,
      product_id: plan.pkg.product.identifier,
      price: plan.pkg.product.price,
      currency: plan.pkg.product.currencyCode,
    })
  },

  async conversionContext(): Promise<ConversionContext> {
    const { paywallCount } = await engagementService.getPaywallContext()
    return {
      paywall_count: paywallCount,
      total_actions: engagementStorage.getActionCount(),
    }
  },
}
