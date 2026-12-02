import { Section, SectionContent } from '@/components/settings/SettingsSection'
import { ThemedText } from '@/components/ui/ThemedText'
import { usePremium } from '@/hooks/usePremium'
import { useThemedColor } from '@/hooks/useThemedColor'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

export function BillingIssueBanner() {
  const { t, i18n } = useTranslation()
  const { billingIssue } = usePremium()
  const isDark = useThemedColor()

  if (!billingIssue) return null

  const date = new Date(billingIssue.accessEndsAtMs).toLocaleDateString(i18n.language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const title = t('subscription.billingIssueTitle')
  const message = t('subscription.billingIssueMessage', { date })

  return (
    <Section>
      <SectionContent>
        <View
          accessible
          accessibilityLabel={`${title}. ${message}`}
          className="flex-row items-start gap-3 px-4 py-3.5">
          <View className="mt-0.5 h-8 w-8 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-500/20">
            <Ionicons
              name="card-outline"
              size={17}
              color={isDark ? '#f59e0b' : '#b45309'}
              importantForAccessibility="no"
            />
          </View>
          <View className="flex-1">
            <ThemedText variant="body" weight="semibold" className="mb-1">
              {title}
            </ThemedText>
            <ThemedText variant="label" color="muted" weight="normal">
              {message}
            </ThemedText>
          </View>
        </View>
      </SectionContent>
    </Section>
  )
}
