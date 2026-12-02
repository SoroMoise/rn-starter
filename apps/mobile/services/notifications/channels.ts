import i18n, { ensureLanguageLoaded, getActiveLanguageFromStorage } from '@/i18n/service'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

export const NOTIFICATION_CHANNEL_ID = 'reminders'

const VIBRATION_PATTERN = [0, 250, 250, 250]

const reminderChannelText = (): { name: string; description: string } => {
  const lng = ensureLanguageLoaded(getActiveLanguageFromStorage())
  return {
    name: i18n.t('notifications.channelName', { lng, defaultValue: 'Reminders' }),
    description: i18n.t('notifications.channelDescription', {
      lng,
      defaultValue: 'Scheduled local reminders',
    }),
  }
}

// Android applies only the name and description to a channel that exists: sound, vibration and
// importance are frozen at creation, and a channel deleted then re-created under the same id comes
// back with the settings it had. A channel that must sound differently needs a new id.
export async function ensureReminderChannel(): Promise<void> {
  if (Platform.OS !== 'android') return

  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    ...reminderChannelText(),
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: VIBRATION_PATTERN,
    enableVibrate: true,
    lightColor: '#f59e0b',
  })
}

export async function renameNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return

  try {
    if (await Notifications.getNotificationChannelAsync(NOTIFICATION_CHANNEL_ID)) {
      await ensureReminderChannel()
    }
  } catch (error) {
    void crashlyticsService.recordError(error, { source: 'renameNotificationChannels' })
  }
}
