import * as Notifications from 'expo-notifications'

const TAP_TARGETS = {
  settings: '/settings',
} as const

export type NotificationOpen = keyof typeof TAP_TARGETS

export type NotificationTapTarget = (typeof TAP_TARGETS)[NotificationOpen]

const isKnownOpen = (open: unknown): open is NotificationOpen =>
  typeof open === 'string' && Object.prototype.hasOwnProperty.call(TAP_TARGETS, open)

export function tapTargetOf(
  response: Notifications.NotificationResponse
): NotificationTapTarget | null {
  if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return null
  const open: unknown = response.notification.request.content.data?.open
  return isKnownOpen(open) ? TAP_TARGETS[open] : null
}
