import { useThemeColor } from '@/components/Themed'
import { AppUpdateIsland } from '@/components/layout/AppUpdateIsland'
import { NotificationTapHost } from '@/components/layout/NotificationTapHost'
import { RatingAskHost } from '@/components/layout/RatingAskHost'
import { TelemetryEffects } from '@/components/layout/TelemetryEffects'
import { TrialReminderHost } from '@/components/layout/TrialReminderHost'
import { RTLRestartBanner } from '@/components/ui/RTLRestartBanner'
import { usePremium } from '@/hooks/usePremium'
import '@/i18n/service'
import { AdFreeProvider, useAdFree } from '@/providers/AdFreeProvider'
import { QueryProvider } from '@/providers/QueryProvider'
import { SubscriptionProvider } from '@/providers/SubscriptionProvider'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { ToastProvider } from '@/providers/ToastProvider'
import { AdService } from '@/services/api/adService'
import { adsAllowedInEnvironment } from '@/services/api/adEnvironment'
import { consentService } from '@/services/api/consentService'
import { analyticsService } from '@/services/api/analyticsService'
import { contextualPaywallService } from '@/services/api/contextualPaywall'
import { engagementService } from '@/services/api/engagementService'
import { remoteConfigService } from '@/services/api/remoteConfigService'
import { syncFreeTier } from '@/services/freeTier'
import { renameNotificationChannels } from '@/services/notifications'
import { useOnboardingStore } from '@/stores/onboardingStore'
import { useSettingsStore } from '@/stores/settingsStore'
import Constants from 'expo-constants'
import { Stack } from 'expo-router'
import { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import '../global.css'

export const unstable_settings = {
  initialRouteName: '(tabs)',
}

function RootStack() {
  const colors = useThemeColor()

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.screenBackground },
      }}
    />
  )
}

function AppContent() {
  const { isAdFreeActive } = useAdFree()
  const { isPremium, isInitialized: isSubscriptionInitialized } = usePremium()
  const language = useSettingsStore((s) => s.settings.language)
  const theme = useSettingsStore((s) => s.settings.theme)

  const isOnboardingCompleted = useOnboardingStore((s) => s.isCompleted)
  const [isSessionStarted, setIsSessionStarted] = useState(false)

  useEffect(() => {
    if (!isSubscriptionInitialized) return
    const run = async () => {
      const appVersion = Constants.expoConfig?.version ?? 'unknown'
      const [sessionCtx] = await Promise.all([
        engagementService.initSession(),
        analyticsService.init({ isPremium, platform: Platform.OS, appVersion }),
      ])
      contextualPaywallService.resetSession()
      setIsSessionStarted(true)
      await Promise.all([
        analyticsService.setUserProperty({ name: 'preferred_language', value: language }),
        analyticsService.setUserProperty({
          name: 'session_count',
          value: String(sessionCtx.sessionCount),
        }),
        analyticsService.setUserProperty({
          name: 'days_since_install',
          value: String(sessionCtx.daysSinceInstall),
        }),
      ])
      analyticsService.track('app_session_started', {
        language,
        theme,
        is_ad_free_active: isAdFreeActive,
        is_premium: isPremium,
        platform: Platform.OS,
        app_version: appVersion,
        session_count: sessionCtx.sessionCount,
        days_since_install: sessionCtx.daysSinceInstall,
      })
    }
    void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubscriptionInitialized])

  useEffect(() => {
    if (!isOnboardingCompleted || isPremium) return
    if (!adsAllowedInEnvironment()) return
    void remoteConfigService
      .init()
      .then(() => consentService.gather())
      .then(() => AdService.initialize())
  }, [isOnboardingCompleted, isPremium])

  useEffect(() => {
    void syncFreeTier()
  }, [])

  useEffect(() => {
    void renameNotificationChannels()
  }, [language])

  if (!isOnboardingCompleted) {
    /* eslint-disable-next-line @typescript-eslint/no-require-imports -- required while shown:
       imported, its steps and the libraries only they use would be evaluated at every launch of
       an onboarded user (no inline requires in this SDK) */
    const { OnboardingScreen } = require('@/components/onboarding/OnboardingScreen') as {
      OnboardingScreen: typeof import('@/components/onboarding/OnboardingScreen').OnboardingScreen
    }
    return <OnboardingScreen />
  }

  return (
    <>
      <RootStack />
      <NotificationTapHost />
      <TrialReminderHost />
      <AppUpdateIsland />
      {isSessionStarted && <RatingAskHost />}
    </>
  )
}

function RootLayoutContent() {
  const colors = useThemeColor()

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.screenBackground }}>
      <TelemetryEffects />
      <QueryProvider>
        <ThemeProvider>
          <ToastProvider>
            <SubscriptionProvider>
              <AdFreeProvider>
                <AppContent />
              </AdFreeProvider>
            </SubscriptionProvider>
          </ToastProvider>
        </ThemeProvider>
      </QueryProvider>
      <RTLRestartBanner />
    </GestureHandlerRootView>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <RootLayoutContent />
    </SafeAreaProvider>
  )
}
