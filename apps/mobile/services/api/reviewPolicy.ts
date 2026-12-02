import { REVIEW_REQUEST_CONFIG, STRONG_RATING_MOMENTS, type RatingMoment } from '@/constants/rating'

const DAY_MS = 24 * 60 * 60 * 1000

export type ReviewCadence = Record<
  'requestCap' | 'cooldownDays' | 'backoffMultiplier' | 'softResetDays',
  number
>

export type ReviewTuning = ReviewCadence &
  Record<'minDaysSinceInstall' | 'minSessions' | 'minActions', number>

export const capBinds = ({
  requestCap,
  cooldownDays,
  backoffMultiplier,
  softResetDays,
}: ReviewCadence): boolean =>
  softResetDays > cooldownDays * Math.pow(backoffMultiplier, requestCap - 1)

export type ReviewRequestState = {
  moment: RatingMoment
  nativeReviewAvailable: boolean
  optedOut: boolean
  requestCount: number
  lastRequestAt: number
  unseenCount: number
  lastUnseenAt: number
  daysSinceInstall: number
  sessionCount: number
  totalActions: number
  lastAdShownAt: number
  canPresentAutoPromo: boolean
  hadFriction: boolean
  isOnline: boolean
  tuning: ReviewTuning
  now: number
}

export type ReviewSuppressionReason =
  | 'review_unavailable'
  | 'opted_out'
  | 'request_cap'
  | 'cooldown'
  | 'unseen_wait'
  | 'too_new'
  | 'not_enough_sessions'
  | 'not_enough_actions'
  | 'weak_moment'
  | 'ad_collision'
  | 'promo_collision'
  | 'friction'
  | 'offline'

export type ReviewRequestDecision =
  | { show: true; requestIndex: number }
  | { show: false; reason: ReviewSuppressionReason }

export function refusalOutlivesSession(reason: ReviewSuppressionReason): boolean {
  return (
    reason !== 'ad_collision' &&
    reason !== 'promo_collision' &&
    reason !== 'friction' &&
    reason !== 'offline'
  )
}

function unseenWaitMs(unseenCount: number): number {
  const c = REVIEW_REQUEST_CONFIG
  const days = Math.min(c.unseenRetryDays * Math.pow(2, unseenCount - 1), c.unseenRetryMaxDays)
  return days * DAY_MS
}

export function evaluateReviewRequest(state: ReviewRequestState): ReviewRequestDecision {
  const c = { ...REVIEW_REQUEST_CONFIG, ...state.tuning }

  if (!state.nativeReviewAvailable) return { show: false, reason: 'review_unavailable' }
  if (state.optedOut) return { show: false, reason: 'opted_out' }

  const sinceLastRequest = state.now - state.lastRequestAt
  const streakEnded = state.lastRequestAt > 0 && sinceLastRequest >= c.softResetDays * DAY_MS
  const requestsInStreak = streakEnded ? 0 : state.requestCount
  if (requestsInStreak >= c.requestCap) return { show: false, reason: 'request_cap' }

  const cooldownMs = c.cooldownDays * Math.pow(c.backoffMultiplier, requestsInStreak) * DAY_MS
  if (state.lastRequestAt > 0 && sinceLastRequest < cooldownMs) {
    return { show: false, reason: 'cooldown' }
  }

  if (state.unseenCount > 0 && state.now - state.lastUnseenAt < unseenWaitMs(state.unseenCount)) {
    return { show: false, reason: 'unseen_wait' }
  }

  if (state.daysSinceInstall < c.minDaysSinceInstall) return { show: false, reason: 'too_new' }
  if (state.sessionCount < c.minSessions) return { show: false, reason: 'not_enough_sessions' }
  if (state.totalActions < c.minActions) return { show: false, reason: 'not_enough_actions' }
  if (!STRONG_RATING_MOMENTS.includes(state.moment)) return { show: false, reason: 'weak_moment' }

  if (state.now - state.lastAdShownAt < c.adQuietSeconds * 1000) {
    return { show: false, reason: 'ad_collision' }
  }
  if (!state.canPresentAutoPromo) return { show: false, reason: 'promo_collision' }
  if (state.hadFriction) return { show: false, reason: 'friction' }
  if (!state.isOnline) return { show: false, reason: 'offline' }

  return { show: true, requestIndex: requestsInStreak + 1 }
}
