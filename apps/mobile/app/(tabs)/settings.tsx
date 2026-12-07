import { AdBanner } from '@/components/ads/AdBanner'
import { AdFreeSection } from '@/components/settings/AdFreeSection'
import { BillingIssueBanner } from '@/components/settings/BillingIssueBanner'
import { DisplaySection } from '@/components/settings/DisplaySection'
import { LegalSupportSection } from '@/components/settings/LegalSupportSection'
import { PremiumBanner } from '@/components/settings/PremiumBanner'
import { SettingsFooter } from '@/components/settings/SettingsFooter'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { ADMOB_SETTINGS_BANNER_ID, AD_BANNER_SETTINGS_ENABLED } from '@/constants/admob'
import { useAdBannerReserve } from '@/hooks/useAdBannerReserve'
import { useAdPlacementActive } from '@/hooks/useAdPlacementActive'
import { loadLanguage } from '@/i18n/service'
import { useToast } from '@/providers/ToastProvider'
import { analyticsService } from '@/services/api/analyticsService'
import { useSettingsStore } from '@/stores/settingsStore'
import type { Language } from '@/types'
import { isRTLLanguage } from '@/utils/rtl'
import { LanguagePicker } from '@components/ui/LanguagePicker'
import { ScreenHeading } from '@components/ui/ScreenHeading'
import { RTL_RESTART_BANNER_ENABLED, UI_CONFIG } from '@constants/config'
import { useTabBarPadding } from '@hooks/useTabBarPadding'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView } from 'react-native'

export default function SettingsScreen() {
  const { t, i18n } = useTranslation()
  const language = useSettingsStore((s) => s.settings.language)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const { showToast } = useToast()

  const isBannerVisible = useAdPlacementActive({
    unitId: ADMOB_SETTINGS_BANNER_ID,
    enabled: AD_BANNER_SETTINGS_ENABLED,
  })
  const bannerReserve = useAdBannerReserve({ isBannerVisible })
  const tabBarPadding = useTabBarPadding(bannerReserve) + 20

  const [showLanguagePicker, setShowLanguagePicker] = useState(false)

  useEffect(() => {
    if (language !== i18n.language) {
      loadLanguage(language)
      i18n.changeLanguage(language)
    }
  }, [language, i18n])

  const handleLanguageChange = (next: Language) => {
    analyticsService.track('settings_language_changed', {
      language_code: next,
      previous_language: language,
    })
    void analyticsService.setUserProperty({ name: 'preferred_language', value: next })
    setLanguage(next)

    if (RTL_RESTART_BANNER_ENABLED) return

    const directionChanged = isRTLLanguage(language) !== isRTLLanguage(next)
    if (directionChanged) {
      const targetT = i18n.getFixedT(next)
      showToast({ message: targetT('settings.languageChanged'), type: 'success' })
    }
  }

  return (
    <ScreenContainer>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: UI_CONFIG.SCREEN_GUTTER,
          paddingBottom: tabBarPadding,
        }}>
        <ScreenHeading
          className="mb-4 mt-3.5"
          title={t('settings.title')}
          subtitle={t('settings.subtitle')}
        />

        <PremiumBanner />
        <BillingIssueBanner />

        <DisplaySection onOpenLanguagePicker={() => setShowLanguagePicker(true)} />

        <AdFreeSection />

        <LegalSupportSection />

        <SettingsFooter />
      </ScrollView>

      <LanguagePicker
        visible={showLanguagePicker}
        onClose={() => setShowLanguagePicker(false)}
        onSelect={handleLanguageChange}
        selectedLanguage={language}
      />

      <AdBanner
        adBannerId={ADMOB_SETTINGS_BANNER_ID}
        screenName="settings"
        enabled={AD_BANNER_SETTINGS_ENABLED}
      />
    </ScreenContainer>
  )
}
