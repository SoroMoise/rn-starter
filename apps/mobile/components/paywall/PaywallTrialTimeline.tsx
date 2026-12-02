import { ThemedText } from '@/components/ui/ThemedText'
import { UI_COLORS } from '@/constants/uiColors'
import { planPrice } from '@/hooks/usePaywallPlans'
import { useThemedColor } from '@/hooks/useThemedColor'
import { trialReminderAt } from '@/services/notifications/trialReminder'
import type { Language } from '@/types'
import { trialEndsAt, type OfferingPlan } from '@/utils/offerings'
import { formatDayMonth } from '@/utils/time'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

type Step = {
  key: 'today' | 'reminder' | 'charge'
  icon: ComponentProps<typeof Ionicons>['name']
  title: string
  body: string
}

export function PaywallTrialTimeline({
  plan,
  className,
}: {
  plan: OfferingPlan | null
  className?: string
}) {
  const { t, i18n } = useTranslation()
  const isDark = useThemedColor()
  const language = i18n.language as Language

  const steps = useMemo<Step[] | null>(() => {
    if (!plan) return null
    const startedAtMs = Date.now()
    const endsAtMs = trialEndsAt({ plan, startedAtMs })
    if (endsAtMs === null) return null
    const reminderAtMs = trialReminderAt({ startedAtMs, endsAtMs })
    const reminder: Step[] =
      reminderAtMs === null
        ? []
        : [
            {
              key: 'reminder',
              icon: 'notifications',
              title: formatDayMonth({ date: reminderAtMs, language }),
              body: t('paywall.timeline.reminderBody'),
            },
          ]
    return [
      {
        key: 'today',
        icon: 'lock-open',
        title: t('paywall.timeline.today'),
        body: t('paywall.timeline.todayBody'),
      },
      ...reminder,
      {
        key: 'charge',
        icon: 'card',
        title: formatDayMonth({ date: endsAtMs, language }),
        body: t('paywall.timeline.chargeBody', { price: planPrice({ plan, t }) }),
      },
    ]
  }, [plan, t, language])

  if (!steps) return null

  return (
    <View className={`rounded-2xl bg-surface-light px-4 py-3.5 dark:bg-white/5 ${className ?? ''}`}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1
        const isCharge = step.key === 'charge'
        return (
          <View key={step.key} accessible className="flex-row gap-3">
            <View className="items-center">
              <View
                className={`h-8 w-8 items-center justify-center rounded-full ${
                  isCharge ? 'bg-pro-100 dark:bg-pro-500/[0.15]' : 'bg-accent-700'
                }`}>
                <Ionicons
                  name={step.icon}
                  size={15}
                  color={isCharge ? UI_COLORS.pro[isDark ? 300 : 700] : '#ffffff'}
                  importantForAccessibility="no"
                />
              </View>
              {isLast ? null : (
                <View className="my-1 w-0.5 flex-1 rounded-full bg-line-light dark:bg-line-dark" />
              )}
            </View>
            <View className={`flex-1 pt-1 ${isLast ? '' : 'pb-4'}`}>
              <ThemedText variant="label" weight="bold">
                {step.title}
              </ThemedText>
              <ThemedText variant="caption" color="muted" className="mt-0.5">
                {step.body}
              </ThemedText>
            </View>
          </View>
        )
      })}
    </View>
  )
}
