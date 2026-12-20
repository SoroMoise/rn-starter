import type { PaywallSource, PurchaseSurface } from '@/constants/purchases'
import type { RatingMoment } from '@/constants/rating'
import type { ReviewSuppressionReason } from '@/services/api/reviewPolicy'
import type { FrictionReason } from '@/services/promo/sessionSignals'
import type { OnboardingStepKind } from '@/types'
import type { PlanPeriod } from '@/utils/offerings'
import type { FlexibleUpdateResult } from 'in-app-updates'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import { engagementService } from '@/services/api/engagementService'
import {
  logEvent as analyticsLogEvent,
  logScreenView as analyticsLogScreenView,
  getAnalytics,
  getAppInstanceId as getAnalyticsAppInstanceId,
  setUserId as setAnalyticsUserId,
  setUserProperty as setAnalyticsUserProperty,
} from '@react-native-firebase/analytics'
import { isTestLab } from 'app-environment'
import Constants from 'expo-constants'

let _analytics: ReturnType<typeof getAnalytics> | null = null
const analytics = () => (_analytics ??= getAnalytics())

type EventParams = Record<string, string | number | boolean>

type SessionParams = {
  session_count: number
  days_since_install: number
}

const SESSION_STAMPED_EVENTS = [
  'onboarding_completed',
  'action_performed',
  'paywall_shown',
  'paywall_dismissed',
  'purchase_started',
  'purchase_pending',
  'purchase_cancelled',
  'purchase_failed',
  'purchase_completed',
] as const

type SessionStampedEvent = (typeof SESSION_STAMPED_EVENTS)[number]

const isSessionStamped = (name: string): name is SessionStampedEvent =>
  (SESSION_STAMPED_EVENTS as readonly string[]).includes(name)

const sessionParams = (): SessionParams => {
  const { sessionCount, daysSinceInstall } = engagementService.currentSession()
  return { session_count: sessionCount, days_since_install: daysSinceInstall }
}

type AppContext = {
  platform: string
  appVersion: string
  isPremium: boolean
}

export type PaywallExit = 'close_button' | 'back' | 'swipe' | 'lifetime_declined'

export type AnalyticsEventMap = {
  app_session_started: {
    language: string
    theme: string
    is_ad_free_active: boolean
    is_premium: boolean
    platform: string
    app_version: string
    session_count: number
    days_since_install: number
  }

  onboarding_started: undefined
  onboarding_step_viewed: {
    step_index: number
    step_name: OnboardingStepKind
    time_on_previous_step_s?: number
  }
  onboarding_completed: { duration_s: number } & SessionParams
  onboarding_back_pressed: { from_step: number; from_step_name: OnboardingStepKind }
  onboarding_exit_intent_shown: {
    time_on_pitch_s: number
  }
  onboarding_exit_intent_outcome: {
    outcome: 'recovered_to_trial' | 'confirmed_skip' | 'dismissed_outside'
  }
  onboarding_pro_detected: {
    step: OnboardingStepKind
  }
  onboarding_pro_welcome_outcome: {
    outcome: 'skip' | 'continue'
  }

  action_performed: { total_actions: number } & SessionParams

  settings_theme_changed: { theme: string; previous_theme: string }
  settings_language_changed: { language_code: string; previous_language: string }
  external_link_opened: {
    link_type: 'privacy_policy' | 'terms_of_service' | 'support' | 'manage_subscription'
  }

  rewarded_ad_result: {
    result: 'completed' | 'dismissed' | 'failed'
    ad_free_duration_minutes: number
  }

  rate_app_clicked: undefined
  ad_privacy_options_opened: undefined
  licences_opened: undefined
  rating_ask_shown: {
    moment: RatingMoment
    request_index: number
    action_count: number
    session_count: number
    days_since_install: number
  }
  rating_ask_unseen: {
    moment: RatingMoment
    request_index: number
    result: 'unseen' | 'app_backgrounded' | 'failed'
    action_count: number
    session_count: number
    days_since_install: number
  }
  rating_ask_suppressed: {
    moment: RatingMoment
    reason: ReviewSuppressionReason
    friction_reason?: FrictionReason
    action_count: number
    session_count: number
    days_since_install: number
  }
  review_flow_launched: { duration_ms: number; likely_displayed: boolean }
  review_flow_failed: { error_code: string }
  store_listing_opened: { reason: string }
  app_update_offered: undefined
  app_update_answered: { result: FlexibleUpdateResult }
  app_update_downloaded: undefined
  app_update_restarted: undefined
  rating_sentiment_given: { stars: number; source: 'auto' | 'manual'; action_count: number }
  rating_later: { source: 'auto' | 'manual' }
  rating_declined: { source: 'auto' }

  paywall_shown: {
    source: PaywallSource
    offering_id: string
    paywall_count: number
    has_trial_offer: boolean
    total_actions: number
    default_plan?: PlanPeriod
    default_price?: number
    currency?: string
  } & SessionParams
  paywall_dismissed: {
    source: PaywallSource
    how: PaywallExit
    time_on_paywall_s: number
    selected_plan: PlanPeriod | 'none'
    lifetime_offer_shown: boolean
  } & SessionParams
  paywall_lifetime_offer_shown: {
    source: PaywallSource
    product_id: string
    price: number
    currency: string
  }
  paywall_plan_selected: {
    plan: PlanPeriod
    product_id: string
    source: PaywallSource
    surface: PurchaseSurface
  }
  purchase_started: {
    plan: PlanPeriod
    source: PaywallSource
    surface: PurchaseSurface
    product_id: string
    offering_id: string
    has_trial: boolean
  } & SessionParams
  purchase_pending: {
    plan: PlanPeriod
    source: PaywallSource
    surface: PurchaseSurface
    product_id: string
  } & SessionParams
  purchase_completed: {
    plan: PlanPeriod
    source: PaywallSource
    surface: PurchaseSurface
    product_id: string
    offering_id: string
    revenue: number
    currency: string
    paywall_count: number
    total_actions: number
    trial_started: boolean
    sandbox: boolean
  } & SessionParams
  purchase_failed: {
    plan: PlanPeriod
    source: PaywallSource
    surface: PurchaseSurface
    error_code: string
  } & SessionParams
  purchase_cancelled: {
    plan: PlanPeriod
    source: PaywallSource
    surface: PurchaseSurface
    has_trial: boolean
    time_in_store_s: number
  } & SessionParams
  restore_purchases_completed: {
    outcome: 'restored' | 'already_premium' | 'nothing_found'
    source: PaywallSource
    surface: PurchaseSurface
  }
  subscription_restored: { plan: PlanPeriod }
  restore_purchases_initiated: { source: PaywallSource; surface: PurchaseSurface }
  restore_purchases_failed: { error_code: string; source: PaywallSource; surface: PurchaseSurface }
  subscription_synced: { is_premium: boolean; plan: string }
}

type TrackParams<K extends keyof AnalyticsEventMap> = K extends SessionStampedEvent
  ? Omit<AnalyticsEventMap[K], keyof SessionParams>
  : AnalyticsEventMap[K]

export const analyticsService = {
  _context: null as AppContext | null,

  track<K extends keyof AnalyticsEventMap>(name: K, params?: TrackParams<K>): void {
    const logged = isSessionStamped(name) ? { ...params, ...sessionParams() } : params

    if (__DEV__) {
      console.log(`__DEV__ [Analytics] ${name}`, logged ?? '')

      return
    }

    try {
      void analyticsLogEvent(analytics(), name, logged as EventParams | undefined)
      crashlyticsService.log(`[Analytics] ${name}`)
    } catch {}
  },

  async logScreenView(screenName: string): Promise<void> {
    if (__DEV__) {
      console.log(`__DEV__ [Analytics] screen_view: ${screenName}`)
      return
    }

    try {
      await analyticsLogScreenView(analytics(), {
        screen_name: screenName,
        screen_class: screenName,
      })
      crashlyticsService.log(`[Analytics] screen_view: ${screenName}`)
    } catch {}
  },

  async init(context: AppContext): Promise<void> {
    this._context = context
    const appVersion = Constants.expoConfig?.version ?? 'unknown'
    try {
      await Promise.all([
        this.setUserProperty({ name: 'platform', value: context.platform }),
        this.setUserProperty({ name: 'app_version', value: appVersion }),
        this.setUserProperty({ name: 'is_premium', value: String(context.isPremium) }),
      ])
    } catch {}
  },

  updateContext(patch: Partial<AppContext>): void {
    if (this._context) {
      this._context = { ...this._context, ...patch }
    }
    if (patch.isPremium !== undefined) {
      void this.setUserProperty({ name: 'is_premium', value: String(patch.isPremium) })
    }
  },

  markTestLab(): void {
    if (isTestLab) void this.setUserProperty({ name: 'test_lab', value: 'true' })
  },

  async setUserProperty({ name, value }: { name: string; value: string | null }): Promise<void> {
    if (__DEV__) {
      console.log(`__DEV__ [Analytics] user_property: ${name} = ${value}`)
      return
    }

    try {
      await setAnalyticsUserProperty(analytics(), name, value)
    } catch {}
  },

  async setUserId(id: string | null): Promise<void> {
    if (__DEV__) {
      console.log(`__DEV__ [Analytics] user_id: ${id}`)
      return
    }

    try {
      await setAnalyticsUserId(analytics(), id)
    } catch {}
  },

  async appInstanceId(): Promise<string | null> {
    if (__DEV__) return null
    try {
      return await getAnalyticsAppInstanceId(analytics())
    } catch {
      return null
    }
  },

  logOnboardingStepViewed(params: {
    stepIndex: number
    stepName: OnboardingStepKind
    timeOnPreviousStepS: number | null
  }): void {
    this.track('onboarding_step_viewed', {
      step_index: params.stepIndex,
      step_name: params.stepName,
      ...(params.timeOnPreviousStepS !== null && {
        time_on_previous_step_s: params.timeOnPreviousStepS,
      }),
    })
  },

  logOnboardingBackPressed(params: { fromStep: number; fromStepName: OnboardingStepKind }): void {
    this.track('onboarding_back_pressed', {
      from_step: params.fromStep,
      from_step_name: params.fromStepName,
    })
  },
}
