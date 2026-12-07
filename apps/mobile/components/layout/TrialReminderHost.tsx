import { NotifySheet } from '@/components/ui/NotifySheet'
import { STORE_NAME, TRIAL_REMINDER, type TrialPeriod } from '@/constants/purchases'
import { useNotificationPermission } from '@/hooks/useNotificationPermission'
import { usePaywallVisible } from '@/hooks/usePaywallVisible'
import { usePremium } from '@/hooks/usePremium'
import { syncReminder, type NotificationOpen } from '@/services/notifications'
import {
  TRIAL_REMINDER_GROUP,
  shouldOfferTrialReminder,
  trialReminderAt,
} from '@/services/notifications/trialReminder'
import { promoCoordinator } from '@/services/promo/promoCoordinator'
import { trialReminderStorage } from '@/services/storage/domains/trialReminder'
import { useOverlayStore } from '@/stores/overlayStore'
import type { Language } from '@/types'
import { formatDayMonth } from '@/utils/time'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const OPENS: NotificationOpen = 'settings'

export function TrialReminderHost() {
  const { trial } = usePremium()

  useEffect(() => {
    if (trial === null) void syncReminder({ group: TRIAL_REMINDER_GROUP, reminder: null })
  }, [trial])

  return trial ? <TrialReminder trial={trial} /> : null
}

function TrialReminder({ trial }: { trial: TrialPeriod }) {
  const { t, i18n } = useTranslation()
  const isPaywallVisible = usePaywallVisible()
  const isOverlayUp = useOverlayStore((s) => s.count > 0)
  const { permission, request } = useNotificationPermission()
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const { endsAtMs } = trial
  const reminderAt = trialReminderAt(trial)
  const isGranted = permission?.isGranted ?? null
  const isAskable = permission !== null && !permission.isGranted && permission.canAskAgain
  const language = i18n.language as Language

  useEffect(() => {
    if (isGranted === null) return
    void syncReminder({
      group: TRIAL_REMINDER_GROUP,
      reminder:
        !isGranted || reminderAt === null
          ? null
          : {
              at: reminderAt,
              content: {
                title: t('notifications.trialEnding.title', {
                  date: formatDayMonth({ date: endsAtMs, language }),
                }),
                body: t('notifications.trialEnding.body', { store: STORE_NAME }),
              },
              data: { open: OPENS },
            },
    })
  }, [isGranted, endsAtMs, reminderAt, language, t])

  useEffect(() => {
    const shouldOffer = shouldOfferTrialReminder({
      reminderAt,
      isAskable,
      canInterrupt: promoCoordinator.canPresentAutoPromo(),
      isPaywallVisible,
      isOverlayUp,
      wasOffered: trialReminderStorage.wasOfferedFor(endsAtMs),
      now: Date.now(),
    })
    if (!shouldOffer) return
    const timer = setTimeout(() => {
      if (!promoCoordinator.canPresentAutoPromo()) return
      promoCoordinator.markAutoPromoShown()
      trialReminderStorage.markOfferedFor(endsAtMs)
      setIsSheetOpen(true)
    }, TRIAL_REMINDER.askSettleMs)
    return () => clearTimeout(timer)
  }, [endsAtMs, reminderAt, isAskable, isPaywallVisible, isOverlayUp])

  const close = useCallback(
    ({ turnOn }: { turnOn: boolean }) => {
      setIsSheetOpen(false)
      if (turnOn) request().catch(() => undefined)
    },
    [request]
  )

  return (
    <NotifySheet
      visible={isSheetOpen}
      title={t('trialReminderSheet.title')}
      body={t('trialReminderSheet.body', {
        date: reminderAt === null ? '' : formatDayMonth({ date: reminderAt, language }),
      })}
      onClose={close}
    />
  )
}
