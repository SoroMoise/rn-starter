import { useNavigationReady } from '@/hooks/useNavigationReady'
import { tapTargetOf } from '@/services/notifications'
import { currentPath, resetToHome } from '@/utils/navigation'
import * as Notifications from 'expo-notifications'
import { useEffect } from 'react'

export function NotificationTapHost() {
  const isNavigationReady = useNavigationReady()

  useEffect(() => {
    if (!isNavigationReady) return

    const handle = (response: Notifications.NotificationResponse) => {
      const target = tapTargetOf(response)
      if (!target) return
      Notifications.clearLastNotificationResponse()
      if (currentPath() !== target) resetToHome(target)
    }

    const last = Notifications.getLastNotificationResponse()
    if (last) handle(last)
    const subscription = Notifications.addNotificationResponseReceivedListener(handle)
    return () => subscription.remove()
  }, [isNavigationReady])

  return null
}
