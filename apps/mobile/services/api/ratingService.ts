import { APP_STORE_URL, PLAY_STORE_MARKET_URL, PLAY_STORE_WEB_URL } from '@/constants/rating'
import { analyticsService } from '@/services/api/analyticsService'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import * as StoreReview from 'expo-store-review'
import { AppState, Linking, Platform } from 'react-native'

const REVIEW_FLOW_SETTLE_MS = 700

function storeCandidates(): (string | undefined)[] {
  if (Platform.OS === 'ios') return [APP_STORE_URL]
  return [PLAY_STORE_MARKET_URL, PLAY_STORE_WEB_URL]
}

export async function isNativeReviewAvailable(): Promise<boolean> {
  try {
    return await StoreReview.isAvailableAsync()
  } catch {
    return false
  }
}

export type NativeReviewResult = 'displayed' | 'unseen' | 'app_backgrounded' | 'failed'

/**
 * Native in-app review. Reserved for automatic flows: Play enforces an
 * undocumented per-user quota and silently skips the dialog once it is spent,
 * which is why Google forbids wiring this to a button. Use `openStoreListing`
 * for anything the user taps on purpose.
 *
 * Play's card is an activity over the app's, so a card that showed takes the
 * app out of the foreground; one Play skipped (quota, a build Play didn't
 * install, an account that already reviewed) resolves without leaving it. The
 * duration says nothing: it includes Play's network round trip.
 *
 * A failure is traced, never answered with the store listing: Google asks that
 * an error in the flow be neither reported to the user nor allowed to change
 * the app's own flow, and nobody asked to leave the app.
 */
export async function requestNativeReview(): Promise<NativeReviewResult> {
  await new Promise((resolve) => setTimeout(resolve, REVIEW_FLOW_SETTLE_MS))
  if (AppState.currentState !== 'active') {
    analyticsService.track('review_flow_failed', { error_code: 'app_backgrounded' })
    return 'app_backgrounded'
  }

  let leftForeground = false
  const markLeft = () => {
    leftForeground = true
  }
  const changeSubscription = AppState.addEventListener('change', (state) => {
    if (state !== 'active') markLeft()
  })
  const blurSubscription =
    Platform.OS === 'android' ? AppState.addEventListener('blur', markLeft) : null

  try {
    const startedAt = Date.now()
    await StoreReview.requestReview()
    const durationMs = Date.now() - startedAt

    analyticsService.track('review_flow_launched', {
      duration_ms: durationMs,
      likely_displayed: leftForeground,
    })
    // StoreKit returns before its prompt shows, so iOS cannot tell a prompt it showed from one it
    // skipped: every call there counts as an attempt.
    return leftForeground || Platform.OS === 'ios' ? 'displayed' : 'unseen'
  } catch (error) {
    crashlyticsService.recordError(error, { source: 'requestNativeReview' })
    analyticsService.track('review_flow_failed', {
      error_code: String((error as { code?: unknown } | null)?.code ?? 'unknown'),
    })
    return 'failed'
  } finally {
    changeSubscription.remove()
    blurSubscription?.remove()
  }
}

export async function openStoreListing({ reason }: { reason: string }): Promise<void> {
  for (const url of storeCandidates()) {
    if (!url) continue
    try {
      await Linking.openURL(url)
      analyticsService.track('store_listing_opened', { reason })
      return
    } catch {
      continue
    }
  }

  crashlyticsService.recordError(new Error('No store URL could be opened'), {
    source: `openStoreListing.${reason}`,
  })
}
