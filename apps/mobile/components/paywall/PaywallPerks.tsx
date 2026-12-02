import { ThemedText } from '@/components/ui/ThemedText'
import { benefitsLedBy, type ProBenefitKey } from '@/constants/purchases'
import { UI_COLORS } from '@/constants/uiColors'
import { useThemedColor } from '@/hooks/useThemedColor'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

export function PaywallPerks({ focus = null }: { focus?: ProBenefitKey | null }) {
  const { t } = useTranslation()
  const isDark = useThemedColor()
  const benefits = benefitsLedBy(focus)

  return (
    <View className="rounded-2xl bg-surface-light px-4 dark:bg-white/5">
      {benefits.map((benefit, index) => (
        <View
          key={benefit.key}
          accessible
          className="flex-row items-center gap-3 border-line-light py-3 dark:border-line-dark"
          style={index < benefits.length - 1 && styles.rowBorder}>
          <Ionicons
            name={benefit.icon}
            size={20}
            color={isDark ? UI_COLORS.pro[400] : UI_COLORS.pro[500]}
          />
          <ThemedText
            variant="body"
            weight={benefit.key === focus ? 'bold' : 'medium'}
            className="flex-1">
            {t(benefit.i18nKey, benefit.params)}
          </ThemedText>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
})
