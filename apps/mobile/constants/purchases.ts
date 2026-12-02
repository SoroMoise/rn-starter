import type { ContextualTrigger } from '@/constants/contextualPaywall'
import type Ionicons from '@expo/vector-icons/Ionicons'
import Constants from 'expo-constants'
import type { ComponentProps } from 'react'
import { Platform } from 'react-native'

const purchasesConfig = Constants.expoConfig?.extra?.purchases ?? {}

export const REVENUECAT_API_KEY: string =
  Platform.OS === 'ios' ? (purchasesConfig.iosApiKey ?? '') : (purchasesConfig.androidApiKey ?? '')

export const ENTITLEMENT_PREMIUM = 'premium'

export const ONBOARDING_PLACEMENT = 'onboarding_paywall'

export const STORE_NAME = Platform.OS === 'ios' ? 'App Store' : 'Google Play'

export type TrialPeriod = { startedAtMs: number; endsAtMs: number }

export const TRIAL_REMINDER = {
  longTrialDays: 5,
  longTrialLeadDays: 2,
  shortTrialDays: 3,
  shortTrialLeadDays: 1,
  askSettleMs: 800,
} as const

export type PurchaseSurface =
  | 'paywall'
  | 'lifetime_offer'
  | 'onboarding_premium'
  | 'onboarding_exit_intent'

export type PaywallSource =
  | 'settings'
  | 'home_cta'
  | 'onboarding_premium'
  | 'onboarding_exit_intent'
  | `contextual_${ContextualTrigger}`

export type PurchaseOrigin = { source: PaywallSource; surface: PurchaseSurface }

export const ONBOARDING_PREMIUM_ORIGIN: PurchaseOrigin = {
  source: 'onboarding_premium',
  surface: 'onboarding_premium',
}

export const ONBOARDING_EXIT_INTENT_ORIGIN: PurchaseOrigin = {
  source: 'onboarding_exit_intent',
  surface: 'onboarding_exit_intent',
}

export type ProBenefitKey = 'noAds'

export type ProBenefit = {
  key: ProBenefitKey
  i18nKey: string
  headlineI18nKey: string
  icon: ComponentProps<typeof Ionicons>['name']
  params?: Record<string, number>
}

export const PRO_BENEFITS: readonly ProBenefit[] = [
  {
    key: 'noAds',
    i18nKey: 'paywall.benefit.noAds',
    headlineI18nKey: 'paywall.headline.noAds',
    icon: 'ban-outline',
  },
]

export const PAYWALL_FOCUS: Partial<Record<PaywallSource, ProBenefitKey>> = {
  contextual_rewarded_ad_dismissed: 'noAds',
}

export function paywallLead(source: PaywallSource): ProBenefit | null {
  const focus = PAYWALL_FOCUS[source]
  return PRO_BENEFITS.find((benefit) => benefit.key === focus) ?? null
}

export function benefitsLedBy(focus: ProBenefitKey | null): readonly ProBenefit[] {
  const lead = PRO_BENEFITS.find((benefit) => benefit.key === focus)
  return lead ? [lead, ...PRO_BENEFITS.filter((benefit) => benefit !== lead)] : PRO_BENEFITS
}
