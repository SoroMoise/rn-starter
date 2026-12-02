import { crashlyticsService } from '@/services/api/crashlyticsService'
import { NOTIFICATION_CHANNEL_ID, ensureReminderChannel } from '@/services/notifications/channels'
import {
  cancelReminderGroup,
  reportMissingPermission,
  type ReminderSyncOutcome,
} from '@/services/notifications/dailyReminders'
import { notificationService } from '@/services/notifications/setup'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

export interface DatedReminder {
  at: number
  // Resolved by the caller, in the current language, and frozen at scheduling.
  content: { title: string; body: string }
  data?: Record<string, string>
}

interface ReminderParams {
  group: string
  reminder: DatedReminder | null
}

async function sync({ group, reminder }: ReminderParams): Promise<ReminderSyncOutcome> {
  await cancelReminderGroup(group)
  if (!reminder || reminder.at <= Date.now()) return 'cleared'

  const permission = await notificationService.readPermission()
  if (!permission.isGranted) {
    reportMissingPermission(group)
    return 'permission_missing'
  }

  await ensureReminderChannel()
  await Notifications.scheduleNotificationAsync({
    content: {
      ...reminder.content,
      sound: 'default',
      data: { ...reminder.data, reminderGroup: group },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminder.at,
      ...(Platform.OS === 'android' ? { channelId: NOTIFICATION_CHANNEL_ID } : {}),
    },
  })
  return 'scheduled'
}

let queue: Promise<unknown> = Promise.resolve()

export function syncReminder(params: ReminderParams): Promise<ReminderSyncOutcome> {
  const run = queue
    .then(() => sync(params))
    .catch((error: unknown): ReminderSyncOutcome => {
      void crashlyticsService.recordError(error, { source: 'syncReminder', group: params.group })
      return 'failed'
    })
  queue = run
  return run
}
