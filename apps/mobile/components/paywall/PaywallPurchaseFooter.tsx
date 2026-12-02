import { PaywallTrustRow } from '@/components/paywall/PaywallTrustRow'
import { GradientButton } from '@/components/ui/GradientButton'
import { ThemedText } from '@/components/ui/ThemedText'
import { UI_CONFIG } from '@/constants/config'
import { GRADIENTS } from '@/constants/uiColors'
import type { OfferingPlan } from '@/utils/offerings'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export type PaywallPurchase = {
  plan: OfferingPlan | null
  ctaLabel: string
  legalNote: string | null
  isLoading: boolean
  onPurchase: () => void
}

type PaywallPurchaseFooterProps = {
  purchase: PaywallPurchase
  pinned: boolean
}

export function PaywallPurchaseFooter({ purchase, pinned }: PaywallPurchaseFooterProps) {
  const insets = useSafeAreaInsets()

  const content = (
    <>
      {purchase.plan ? (
        <View className="mb-2.5">
          <PaywallTrustRow plan={purchase.plan} />
        </View>
      ) : null}
      <GradientButton
        onPress={purchase.onPurchase}
        colors={GRADIENTS.pro}
        isLoading={purchase.isLoading}
        disabled={!purchase.plan}
        gradientStyle={styles.ctaGradient}>
        <ThemedText color="inverse" weight="bold" align="center">
          {purchase.ctaLabel}
        </ThemedText>
      </GradientButton>
      {purchase.legalNote ? (
        <ThemedText variant="caption" color="muted" align="center" className="mt-2">
          {purchase.legalNote}
        </ThemedText>
      ) : null}
    </>
  )

  if (!pinned) return <View className="mb-4">{content}</View>

  return (
    <View
      className="border-t border-line-light bg-screen-light pt-3 dark:border-line-dark dark:bg-screen-dark"
      style={{ paddingBottom: Math.max(insets.bottom, 12) + 4 }}>
      <View className="w-full self-center px-4" style={styles.column}>
        {content}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  column: {
    maxWidth: UI_CONFIG.MAX_CONTENT_WIDTH,
  },
  ctaGradient: {
    minHeight: 54,
    paddingHorizontal: 16,
  },
})
