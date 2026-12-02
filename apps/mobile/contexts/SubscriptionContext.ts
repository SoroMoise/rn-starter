import type { PaywallSource, PurchaseOrigin, TrialPeriod } from '@/constants/purchases'
import type { OfferingPlan, PaywallOffer, PlanPeriod } from '@/utils/offerings'
import { createContext } from 'react'

export type BillingIssue = { accessEndsAtMs: number }

export type SubscriptionContextValue = {
  isPremium: boolean
  isInitialized: boolean
  isLoadingPurchase: boolean
  billingIssue: BillingIssue | null
  trial: TrialPeriod | null | undefined
  managementUrl: string | null
  activeSubscription: PlanPeriod | null
  plans: OfferingPlan[]
  defaultPlan: OfferingPlan | null
  lifetimeOffer: OfferingPlan | null
  onboardingOffer: PaywallOffer
  hasPrices: boolean
  isLoadingPrices: boolean
  retryPrices: () => Promise<void>
  purchasePlan: (params: { plan: OfferingPlan } & PurchaseOrigin) => Promise<void>
  restorePurchases: (params: PurchaseOrigin) => Promise<void>
  openPaywall: (params: { source: PaywallSource }) => Promise<boolean>
  refreshSubscription: () => Promise<void>
}

const initial: SubscriptionContextValue = {
  isPremium: false,
  isInitialized: false,
  isLoadingPurchase: false,
  billingIssue: null,
  trial: undefined,
  managementUrl: null,
  activeSubscription: null,
  plans: [],
  defaultPlan: null,
  lifetimeOffer: null,
  onboardingOffer: { plans: [], defaultPlan: null, lifetimeOffer: null },
  hasPrices: false,
  isLoadingPrices: false,
  retryPrices: async () => {},
  purchasePlan: async () => {},
  restorePurchases: async () => {},
  openPaywall: async () => false,
  refreshSubscription: async () => {},
}

export const SubscriptionContext = createContext<SubscriptionContextValue>(initial)
