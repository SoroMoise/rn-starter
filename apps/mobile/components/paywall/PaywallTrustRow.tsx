import { useThemeColor } from '@/components/Themed'
import { ThemedText } from '@/components/ui/ThemedText'
import { STORE_NAME } from '@/constants/purchases'
import type { OfferingPlan } from '@/utils/offerings'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

type TrustItem = { icon: ComponentProps<typeof Ionicons>['name']; text: string }

export function PaywallTrustRow({ plan }: { plan: OfferingPlan | null }) {
  const { t } = useTranslation()
  const colors = useThemeColor()

  if (!plan) return null

  const items: TrustItem[] = [
    { icon: 'shield-checkmark-outline', text: t('paywall.trustStore', { store: STORE_NAME }) },
  ]
  if (plan.period === 'lifetime') {
    items.push({ icon: 'infinite-outline', text: t('paywall.trustOneTime') })
  } else {
    if (plan.hasTrial && !plan.trialDays) {
      items.push({ icon: 'gift-outline', text: t('paywall.trustTrial') })
    }
    items.push({ icon: 'close-circle-outline', text: t('paywall.trustCancel') })
  }

  return (
    <View className="flex-row flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
      {items.map((item) => (
        <View key={item.icon} accessible className="shrink flex-row items-center gap-1.5">
          <Ionicons
            name={item.icon}
            size={14}
            color={colors.muted}
            importantForAccessibility="no"
          />
          <ThemedText variant="caption" color="muted" weight="medium" className="shrink">
            {item.text}
          </ThemedText>
        </View>
      ))}
    </View>
  )
}
