import { AdBanner } from '@/components/ads/AdBanner'
import { DirectionalIcon } from '@/components/ui/DirectionalIcon'
import { GradientButton } from '@/components/ui/GradientButton'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { ScreenHeading } from '@/components/ui/ScreenHeading'
import { ThemedText } from '@/components/ui/ThemedText'
import { ADMOB_INDEX_BANNER_ID, AD_BANNER_INDEX_ENABLED } from '@/constants/admob'
import { UI_CONFIG } from '@/constants/config'
import { GRADIENTS, UI_COLORS } from '@/constants/uiColors'
import { useActionRating } from '@/hooks/useActionRating'
import { useAdBannerReserve } from '@/hooks/useAdBannerReserve'
import { useAdPlacementActive } from '@/hooks/useAdPlacementActive'
import { usePremium } from '@/hooks/usePremium'
import { useTabBarPadding } from '@/hooks/useTabBarPadding'
import { useAdFree } from '@/providers/AdFreeProvider'
import Ionicons from '@expo/vector-icons/Ionicons'
import { MotiView } from 'moti'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

interface FeatureItem {
  key: string
  icon: IoniconName
}

const FEATURE_ITEMS: FeatureItem[] = [
  { key: 'theme', icon: 'color-palette-outline' },
  { key: 'i18n', icon: 'language-outline' },
  { key: 'paywall', icon: 'card-outline' },
  { key: 'ads', icon: 'megaphone-outline' },
  { key: 'notifications', icon: 'notifications-outline' },
]

export default function HomeScreen() {
  const { t } = useTranslation()
  const { isPremium, openPaywall, defaultPlan } = usePremium()
  const trialLabel = defaultPlan?.hasTrial
    ? defaultPlan.trialDays
      ? t('paywall.trialBadge', { days: defaultPlan.trialDays })
      : t('paywall.trialBadgeNoDays')
    : null
  const { isAdFreeActive } = useAdFree()
  const isBannerVisible = useAdPlacementActive({
    unitId: ADMOB_INDEX_BANNER_ID,
    enabled: AD_BANNER_INDEX_ENABLED,
  })
  const bannerReserve = useAdBannerReserve({ isBannerVisible })
  const tabBarPadding = useTabBarPadding(bannerReserve + 24)

  const { recordAction } = useActionRating({
    isAdFreeActive,
  })

  return (
    <ScreenContainer>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: UI_CONFIG.SCREEN_GUTTER,
          paddingBottom: tabBarPadding,
        }}>
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400 }}>
          <ScreenHeading
            title={t('home.hero.title')}
            subtitle={t('home.hero.subtitle')}
            className="mb-6 mt-3.5"
          />
        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400, delay: 120 }}>
          <View className="mb-4 rounded-2xl bg-surface-light px-5 py-4 dark:bg-surface-dark">
            <ThemedText variant="sectionHeader" color="muted" className="mb-3">
              {t('home.features.title')}
            </ThemedText>
            {FEATURE_ITEMS.map((feat, index) => (
              <View
                key={feat.key}
                className={`flex-row items-center gap-3 py-2.5${
                  index < FEATURE_ITEMS.length - 1
                    ? ' border-b border-line-light dark:border-line-dark'
                    : ''
                }`}>
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-accent-50 dark:bg-accent-900/30">
                  <Ionicons name={feat.icon} size={18} color={UI_COLORS.accent[500]} />
                </View>
                <View className="flex-1">
                  <ThemedText variant="label" weight="semibold">
                    {t(`home.features.${feat.key}.label`)}
                  </ThemedText>
                  <ThemedText variant="caption" color="muted" className="mt-0.5">
                    {t(`home.features.${feat.key}.desc`)}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 400, delay: 240 }}>
          <View className="mt-2">
            {!isPremium && (
              <>
                <GradientButton
                  onPress={() => void openPaywall({ source: 'home_cta' })}
                  colors={GRADIENTS.cta}
                  style={{ height: 58, borderRadius: 16 }}
                  gradientStyle={{ gap: 10 }}
                  accessibilityLabel={t('home.cta.label')}>
                  <ThemedText variant="buttonLarge" color="inverse">
                    {t('home.cta.label')}
                  </ThemedText>
                  <DirectionalIcon name="arrow-forward" size={20} color="#ffffff" />
                </GradientButton>
                {trialLabel ? (
                  <ThemedText variant="caption" color="muted" align="center" className="mt-2">
                    {trialLabel}
                  </ThemedText>
                ) : null}
              </>
            )}

            <Pressable
              onPress={() => void recordAction()}
              accessibilityRole="button"
              accessibilityLabel={t('home.demoAction.label')}
              className="mt-4 flex-row items-center justify-center gap-2 rounded-2xl border border-line-light py-3.5 active:opacity-70 dark:border-line-dark">
              <Ionicons name="sparkles-outline" size={18} color={UI_COLORS.accent[500]} />
              <ThemedText variant="label" weight="semibold">
                {t('home.demoAction.label')}
              </ThemedText>
            </Pressable>
            <ThemedText variant="caption" color="muted" align="center" className="mt-2">
              {t('home.demoAction.sub')}
            </ThemedText>
          </View>
        </MotiView>
      </ScrollView>

      <AdBanner
        adBannerId={ADMOB_INDEX_BANNER_ID}
        screenName="index"
        enabled={AD_BANNER_INDEX_ENABLED}
      />
    </ScreenContainer>
  )
}
