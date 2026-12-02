import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { Linking, Platform } from 'react-native'
import { drawBehindSystemDialog } from 'visible-rendering'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export interface NotificationPermission {
  isGranted: boolean
  canAskAgain: boolean
}

const DELIVERING_IOS_STATUSES: readonly Notifications.IosAuthorizationStatus[] = [
  Notifications.IosAuthorizationStatus.PROVISIONAL,
  Notifications.IosAuthorizationStatus.EPHEMERAL,
]

const toPermission = ({
  status,
  canAskAgain,
  ios,
}: Notifications.NotificationPermissionsStatus): NotificationPermission => ({
  isGranted:
    status === 'granted' || (ios !== undefined && DELIVERING_IOS_STATUSES.includes(ios.status)),
  canAskAgain,
})

export const notificationService = {
  async readPermission(): Promise<NotificationPermission> {
    return toPermission(await Notifications.getPermissionsAsync())
  },

  async requestPermission(): Promise<NotificationPermission> {
    const current = await notificationService.readPermission()
    if (current.isGranted) return current
    return toPermission(await drawBehindSystemDialog(() => Notifications.requestPermissionsAsync()))
  },

  async openSystemSettings(): Promise<void> {
    const packageName = Constants.expoConfig?.android?.package
    if (Platform.OS === 'android' && packageName) {
      const opened = await Linking.sendIntent('android.settings.APP_NOTIFICATION_SETTINGS', [
        { key: 'android.provider.extra.APP_PACKAGE', value: packageName },
      ]).then(
        () => true,
        () => false
      )
      if (opened) return
    }
    await Linking.openSettings()
  },
}
