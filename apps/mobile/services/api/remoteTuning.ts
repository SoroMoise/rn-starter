import {
  AD_INTERSTITIAL_ENABLED,
  AD_REWARDED_ENABLED,
  INTERSTITIAL_CADENCE,
  type InterstitialCadence,
} from '@/constants/admob'
import { CONTEXTUAL_PAYWALL_CONFIG } from '@/constants/contextualPaywall'
import { DEFAULT_FREE_TIER, FREE_TIER_BOUNDS, type FreeTier } from '@/constants/freeTier'
import { REVIEW_REQUEST_CONFIG } from '@/constants/rating'
import { REMOTE_KEYS } from '@/constants/remoteConfig'
import type { ContextualPaywallTuning } from '@/services/api/contextualPaywall/policy'
import { remoteConfigService } from '@/services/api/remoteConfigService'
import { capBinds, type ReviewCadence, type ReviewTuning } from '@/services/api/reviewPolicy'

const DEFAULT_REVIEW_CADENCE: ReviewCadence = {
  requestCap: REVIEW_REQUEST_CONFIG.requestCap,
  cooldownDays: REVIEW_REQUEST_CONFIG.cooldownDays,
  backoffMultiplier: REVIEW_REQUEST_CONFIG.backoffMultiplier,
  softResetDays: REVIEW_REQUEST_CONFIG.softResetDays,
}

const reviewCadence = (): ReviewCadence => {
  const cadence: ReviewCadence = {
    requestCap: remoteConfigService.number({
      key: REMOTE_KEYS.ratingRequestCap,
      fallback: DEFAULT_REVIEW_CADENCE.requestCap,
      min: 1,
      max: 5,
    }),
    cooldownDays: remoteConfigService.number({
      key: REMOTE_KEYS.ratingCooldownDays,
      fallback: DEFAULT_REVIEW_CADENCE.cooldownDays,
      min: 1,
      max: 180,
    }),
    backoffMultiplier: remoteConfigService.number({
      key: REMOTE_KEYS.ratingBackoffMultiplier,
      fallback: DEFAULT_REVIEW_CADENCE.backoffMultiplier,
      min: 1,
      max: 5,
    }),
    softResetDays: remoteConfigService.number({
      key: REMOTE_KEYS.ratingSoftResetDays,
      fallback: DEFAULT_REVIEW_CADENCE.softResetDays,
      min: 30,
      max: 730,
    }),
  }
  return capBinds(cadence) ? cadence : DEFAULT_REVIEW_CADENCE
}

export const remoteTuning = {
  areBannersOn: (): boolean => remoteConfigService.isOn(REMOTE_KEYS.adsBanners),

  isInterstitialOn: (): boolean =>
    AD_INTERSTITIAL_ENABLED && remoteConfigService.isOn(REMOTE_KEYS.adsInterstitial),

  areRewardedAdsOn: (): boolean =>
    AD_REWARDED_ENABLED && remoteConfigService.isOn(REMOTE_KEYS.adsRewarded),

  interstitial: (): InterstitialCadence => ({
    initialThreshold: remoteConfigService.number({
      key: REMOTE_KEYS.interstitialInitialThreshold,
      fallback: INTERSTITIAL_CADENCE.initialThreshold,
      min: 1,
      max: 20,
    }),
    progressiveThreshold: remoteConfigService.number({
      key: REMOTE_KEYS.interstitialProgressiveThreshold,
      fallback: INTERSTITIAL_CADENCE.progressiveThreshold,
      min: 1,
      max: 20,
    }),
    rampUpDays: remoteConfigService.number({
      key: REMOTE_KEYS.interstitialRampUpDays,
      fallback: INTERSTITIAL_CADENCE.rampUpDays,
      min: 0,
      max: 60,
    }),
    minIntervalMs:
      remoteConfigService.number({
        key: REMOTE_KEYS.interstitialMinIntervalSeconds,
        fallback: INTERSTITIAL_CADENCE.minIntervalMs / 1000,
        min: 30,
        max: 3600,
      }) * 1000,
  }),

  contextualPaywall: (): ContextualPaywallTuning => ({
    minActions: remoteConfigService.number({
      key: REMOTE_KEYS.paywallMinActions,
      fallback: CONTEXTUAL_PAYWALL_CONFIG.minActions,
      min: 1,
      max: 100,
    }),
    cooldownDays: remoteConfigService.number({
      key: REMOTE_KEYS.paywallCooldownDays,
      fallback: CONTEXTUAL_PAYWALL_CONFIG.cooldownDays,
      min: 1,
      max: 90,
    }),
    lifetimeCap: remoteConfigService.number({
      key: REMOTE_KEYS.paywallLifetimeCap,
      fallback: CONTEXTUAL_PAYWALL_CONFIG.lifetimeCap,
      min: 0,
      max: 20,
    }),
  }),

  review: (): ReviewTuning => ({
    ...reviewCadence(),
    minDaysSinceInstall: remoteConfigService.number({
      key: REMOTE_KEYS.ratingMinDays,
      fallback: REVIEW_REQUEST_CONFIG.minDaysSinceInstall,
      min: 0,
      max: 60,
    }),
    minSessions: remoteConfigService.number({
      key: REMOTE_KEYS.ratingMinSessions,
      fallback: REVIEW_REQUEST_CONFIG.minSessions,
      min: 1,
      max: 20,
    }),
    minActions: remoteConfigService.number({
      key: REMOTE_KEYS.ratingMinActions,
      fallback: REVIEW_REQUEST_CONFIG.minActions,
      min: 1,
      max: 50,
    }),
  }),

  activatedFreeTier: (): FreeTier => ({
    adFreeMinutes: remoteConfigService.number({
      key: REMOTE_KEYS.freeAdFreeMinutes,
      fallback: DEFAULT_FREE_TIER.adFreeMinutes,
      ...FREE_TIER_BOUNDS.adFreeMinutes,
      live: true,
    }),
  }),
}
