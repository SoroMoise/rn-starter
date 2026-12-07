import { useNavigationReady } from '@/hooks/useNavigationReady'
import { tapTargetOf } from '@/services/notifications'
import { currentPath, resetToHome } from '@/utils/navigation'
import * as Notifications from 'expo-notifications'
import { useEffect, useRef } from 'react'

export function NotificationTapHost() {
  const isNavigationReady = useNavigationReady()
  const handledRef = useRef<string | null>(null)

  useEffect(() => {
    if (!isNavigationReady) return

    // On Android a cold start's tap is both the last response and the listener's first event,
    // and the path it navigates to is stored only once that navigation commits.
    const handle = (response: Notifications.NotificationResponse) => {
      const target = tapTargetOf(response)
      if (!target) return
      const key = `${response.notification.request.identifier}:${response.notification.date}`
      if (handledRef.current === key) return
      handledRef.current = key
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
