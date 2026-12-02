import { PaywallLegalLinks } from '@/components/paywall/PaywallLegalLinks'
import { PaywallPerks } from '@/components/paywall/PaywallPerks'
import { PaywallTrialTimeline } from '@/components/paywall/PaywallTrialTimeline'
import { PaywallTrustRow } from '@/components/paywall/PaywallTrustRow'
import { PriceRetryNotice } from '@/components/paywall/PriceRetryNotice'
import { DirectionalIcon } from '@/components/ui/DirectionalIcon'
import { GradientButton } from '@/components/ui/GradientButton'
import { ThemedText } from '@/components/ui/ThemedText'
import { ONBOARDING_PREMIUM_ORIGIN } from '@/constants/purchases'
import { GRADIENTS, UI_COLORS } from '@/constants/uiColors'
import { usePaywallPlans } from '@/hooks/usePaywallPlans'
import { usePremium } from '@/hooks/usePremium'
import { triggerLight } from '@/utils/haptics'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useThemedColor } from '@hooks/useThemedColor'
import { LinearGradient } from 'expo-linear-gradient'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface PremiumValueStepProps {
  onTriggerSkip: () => void
}

const OFFER_PANEL_CLASS = 'mt-6 rounded-2xl bg-accent-500/[0.06] p-4 dark:bg-white/5'

export function PremiumValueStep({ onTriggerSkip }: PremiumValueStepProps) {
  const { t } = useTranslation()
  const isDark = useThemedColor()
  const insets = useSafeAreaInsets()
  const { isLoadingPrices, onboardingOffer } = usePremium()
  const { selectedPlan, ctaLabel, legalNote, isLoadingPurchase, purchaseSelected } =
    usePaywallPlans({ ...ONBOARDING_PREMIUM_ORIGIN, offer: onboardingOffer })

  const handleStart = useCallback(() => {
    triggerLight()
    void purchaseSelected()
  }, [purchaseSelected])

  return (
    <View className="flex-1">
      <LinearGradient
        colors={isDark ? GRADIENTS.onboardingStepDark : GRADIENTS.onboardingStepLight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="absolute inset-0"
      />
      <ScrollView
        contentContainerClassName="grow"
        contentContainerStyle={{
          paddingTop: insets.top + 88,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}>
        <View className="mb-5 h-16 w-16 items-center justify-center self-center rounded-3xl bg-pro-500/20">
          <Ionicons
            name="star"
            size={32}
            color={isDark ? UI_COLORS.pro[400] : UI_COLORS.pro[600]}
          />
        </View>

        <ThemedText variant="display" align="center" className="text-3xl">
          {t('onboarding.premium.headline')}
        </ThemedText>

        <View className="mt-6">
          <PaywallPerks />
        </View>

        <PaywallTrialTimeline plan={selectedPlan} className="mt-6" />

        <View className="mt-auto pt-5">
          {selectedPlan ? (
            <>
              <GradientButton
                onPress={handleStart}
                isLoading={isLoadingPurchase}
                colors={GRADIENTS.cta}
                style={{ height: 58, borderRadius: 16 }}
                accessibilityLabel={ctaLabel}>
                <ThemedText variant="buttonLarge" color="inverse">
                  {ctaLabel}
                </ThemedText>
                <DirectionalIcon name="arrow-forward" size={20} color="#ffffff" />
              </GradientButton>

              <View className="mt-4">
                <PaywallTrustRow plan={selectedPlan} />
              </View>

              {legalNote ? (
                <ThemedText variant="caption" color="muted" align="center" className="mt-3">
                  {legalNote}
                </ThemedText>
              ) : null}
            </>
          ) : isLoadingPrices ? (
            <View className="mt-6">
              <PriceRetryNotice />
            </View>
          ) : (
            <View className={OFFER_PANEL_CLASS}>
              <ThemedText variant="body" color="muted" align="center" className="mb-2">
                {t('paywall.offerUnavailable')}
              </ThemedText>
              <PriceRetryNotice />
            </View>
          )}

          <Pressable
            onPress={onTriggerSkip}
            disabled={isLoadingPurchase}
            className="mt-4 items-center py-2"
            accessibilityRole="button">
            <ThemedText variant="body" weight="semibold" color="secondary" className="underline">
              {t('onboarding.premium.ctaSkip')}
            </ThemedText>
          </Pressable>

          <View className="mt-2">
            <PaywallLegalLinks origin={ONBOARDING_PREMIUM_ORIGIN} />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
