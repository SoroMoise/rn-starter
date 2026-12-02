import { LifetimeOfferCard } from '@/components/paywall/LifetimeOfferCard'
import { PAYWALL_HERO_HEIGHT, PaywallHero } from '@/components/paywall/PaywallHero'
import { PaywallLegalLinks } from '@/components/paywall/PaywallLegalLinks'
import { PaywallPerks } from '@/components/paywall/PaywallPerks'
import { PaywallPlanCard } from '@/components/paywall/PaywallPlanCard'
import {
  PaywallPurchaseFooter,
  type PaywallPurchase,
} from '@/components/paywall/PaywallPurchaseFooter'
import { PaywallTrialTimeline } from '@/components/paywall/PaywallTrialTimeline'
import { PriceRetryNotice } from '@/components/paywall/PriceRetryNotice'
import { ThemedText } from '@/components/ui/ThemedText'
import Colors from '@/constants/Colors'
import { UI_CONFIG } from '@/constants/config'
import { paywallLead, type PaywallSource } from '@/constants/purchases'
import { usePaywallPlans } from '@/hooks/usePaywallPlans'
import { usePremium } from '@/hooks/usePremium'
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout'
import { useThemedColor } from '@/hooks/useThemedColor'
import { ModalToastViewport } from '@/providers/ToastProvider'
import type { PaywallExit } from '@/services/api/analyticsService'
import { paywallAnalytics } from '@/services/api/paywallAnalytics'
import Ionicons from '@expo/vector-icons/Ionicons'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type PaywallModalProps = {
  visible: boolean
  source: PaywallSource
  onClose: () => void
}

const CONTENT_HORIZONTAL_PADDING = 15
const HERO_MAX_VIEWPORT_RATIO = 0.42
const SHEET_DISMISS_GESTURE: PaywallExit = Platform.OS === 'ios' ? 'swipe' : 'back'

export function PaywallModal({ visible, source, onClose }: PaywallModalProps) {
  const { t } = useTranslation()
  const isDark = useThemedColor()
  const insets = useSafeAreaInsets()
  const { fontScale } = useWindowDimensions()
  const { height: screenHeight, isLargeScreen } = useResponsiveLayout()
  const { isPremium, lifetimeOffer } = usePremium()
  const {
    options,
    selectedPlan,
    selectPlan,
    ctaLabel,
    legalNote,
    hasPrices,
    isLoadingPurchase,
    purchaseSelected,
  } = usePaywallPlans({ source, surface: 'paywall' })

  const heroHeight = isLargeScreen
    ? Math.min(PAYWALL_HERO_HEIGHT, screenHeight * HERO_MAX_VIEWPORT_RATIO)
    : PAYWALL_HERO_HEIGHT

  const lead = paywallLead(source)

  const paywallOpenTimeRef = useRef<number>(0)
  const [isLifetimeOfferVisible, setLifetimeOfferVisible] = useState(false)
  const paywallA11y = isLifetimeOfferVisible ? 'no-hide-descendants' : 'auto'
  const isFooterPinned = hasPrices && fontScale <= UI_CONFIG.LARGE_TEXT_FONT_SCALE
  const purchase: PaywallPurchase = {
    plan: selectedPlan,
    ctaLabel,
    legalNote,
    isLoading: isLoadingPurchase,
    onPurchase: () => void purchaseSelected(),
  }

  useEffect(() => {
    if (isPremium && visible) onClose()
  }, [isPremium, visible, onClose])

  useEffect(() => {
    if (visible) {
      paywallOpenTimeRef.current = Date.now()
      setLifetimeOfferVisible(false)
    }
  }, [visible])

  const dismiss = (how: PaywallExit) => {
    paywallAnalytics.trackDismissed({
      source,
      how,
      openedAtMs: paywallOpenTimeRef.current,
      selectedPlan: selectedPlan?.period ?? null,
      lifetimeOfferShown: isLifetimeOfferVisible,
    })
    setLifetimeOfferVisible(false)
    onClose()
  }

  const handleClose = (how: PaywallExit) => {
    if (lifetimeOffer && !isLifetimeOfferVisible) {
      setLifetimeOfferVisible(true)
      paywallAnalytics.trackLifetimeOfferShown({ source, plan: lifetimeOffer })
      return
    }
    dismiss(how)
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => handleClose(SHEET_DISMISS_GESTURE)}>
      <GestureHandlerRootView style={[styles.container, isDark && styles.containerDark]}>
        <View
          className="absolute inset-x-0 z-10 items-end pb-2"
          style={[styles.header, { top: Math.max(insets.top, 8) }]}
          importantForAccessibility={paywallA11y}>
          <Pressable
            onPress={() => handleClose('close_button')}
            className="p-1"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}>
            <View className="h-8 w-8 items-center justify-center rounded-full bg-black/50">
              <Ionicons name="close" size={18} color="#ffffff" />
            </View>
          </Pressable>
        </View>

        <ScrollView
          importantForAccessibility={paywallA11y}
          className="w-full flex-1 self-center"
          style={styles.scrollColumn}
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: isFooterPinned ? 16 : insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}>
          <View className="mb-2" style={styles.hero}>
            <PaywallHero
              title={lead ? t(`${lead.headlineI18nKey}.title`, lead.params) : t('paywall.title')}
              subtitle={
                lead ? t(`${lead.headlineI18nKey}.subtitle`, lead.params) : t('paywall.subtitle')
              }
              height={heroHeight}
            />
          </View>

          <View className="my-4">
            <PaywallPerks focus={lead?.key ?? null} />
          </View>

          {!hasPrices ? (
            // No offer loaded: showing a price that does not exist, behind an active
            // button that silently does nothing, is worse than saying so.
            <View className="py-6">
              <ThemedText variant="body" color="muted" align="center">
                {t('paywall.offerUnavailable')}
              </ThemedText>
              <PriceRetryNotice />
            </View>
          ) : (
            <>
              <View className="mb-3 mt-2" accessibilityRole="radiogroup">
                {options.map((option) => (
                  <PaywallPlanCard
                    key={option.plan.id}
                    label={option.label}
                    priceString={option.plan.pkg.product.priceString}
                    periodLabel={option.caption}
                    savingsBadge={option.savingsBadge ?? undefined}
                    trialBadge={option.trialBadge ?? undefined}
                    isSelected={selectedPlan?.id === option.plan.id}
                    isDisabled={isLoadingPurchase}
                    onSelect={() => selectPlan(option.plan)}
                  />
                ))}
              </View>

              <PaywallTrialTimeline plan={selectedPlan} className="mb-4" />

              {isFooterPinned ? null : <PaywallPurchaseFooter purchase={purchase} pinned={false} />}
            </>
          )}

          <PaywallLegalLinks origin={{ source, surface: 'paywall' }} />
        </ScrollView>
        {isFooterPinned ? (
          <View importantForAccessibility={paywallA11y}>
            <PaywallPurchaseFooter purchase={purchase} pinned />
          </View>
        ) : null}
        {isLifetimeOfferVisible && lifetimeOffer ? (
          <LifetimeOfferCard
            plan={lifetimeOffer}
            source={source}
            onDecline={() => dismiss('lifetime_declined')}
          />
        ) : null}
        <ModalToastViewport active={visible} />
      </GestureHandlerRootView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.screenBackground,
  },
  containerDark: {
    backgroundColor: Colors.dark.screenBackground,
  },
  header: {
    paddingHorizontal: CONTENT_HORIZONTAL_PADDING,
  },
  scrollColumn: {
    maxWidth: UI_CONFIG.MAX_CONTENT_WIDTH,
  },
  scroll: {
    paddingHorizontal: CONTENT_HORIZONTAL_PADDING,
  },
  hero: {
    marginHorizontal: -CONTENT_HORIZONTAL_PADDING,
  },
})
