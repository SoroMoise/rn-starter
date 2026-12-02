export const REMOTE_KEYS = {
  adsBanners: 'ads_banners_enabled',
  adsInterstitial: 'ads_interstitial_enabled',
  adsRewarded: 'ads_rewarded_enabled',
  interstitialInitialThreshold: 'interstitial_initial_threshold',
  interstitialProgressiveThreshold: 'interstitial_progressive_threshold',
  interstitialRampUpDays: 'interstitial_ramp_up_days',
  interstitialMinIntervalSeconds: 'interstitial_min_interval_s',
  paywallMinActions: 'paywall_min_actions',
  paywallCooldownDays: 'paywall_cooldown_days',
  paywallLifetimeCap: 'paywall_lifetime_cap',
  ratingMinDays: 'rating_min_days_since_install',
  ratingMinSessions: 'rating_min_sessions',
  ratingMinActions: 'rating_min_actions',
  ratingRequestCap: 'rating_request_cap',
  ratingCooldownDays: 'rating_cooldown_days',
  ratingBackoffMultiplier: 'rating_backoff_multiplier',
  ratingSoftResetDays: 'rating_soft_reset_days',
  freeAdFreeMinutes: 'free_ad_free_minutes',
} as const

export type RemoteKey = (typeof REMOTE_KEYS)[keyof typeof REMOTE_KEYS]

export const REMOTE_FETCH_INTERVAL_MS = 12 * 60 * 60 * 1000
