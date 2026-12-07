import { TRIAL_REMINDER, type TrialPeriod } from '@/constants/purchases'

const DAY_MS = 24 * 60 * 60 * 1000

export const TRIAL_REMINDER_GROUP = 'trial_ending'

const leadDaysFor = (trialDays: number): number | null => {
  if (trialDays >= TRIAL_REMINDER.longTrialDays) return TRIAL_REMINDER.longTrialLeadDays
  if (trialDays >= TRIAL_REMINDER.shortTrialDays) return TRIAL_REMINDER.shortTrialLeadDays
  return null
}

export const trialReminderAt = ({ startedAtMs, endsAtMs }: TrialPeriod): number | null => {
  const leadDays = leadDaysFor(Math.round((endsAtMs - startedAtMs) / DAY_MS))
  return leadDays === null ? null : endsAtMs - leadDays * DAY_MS
}

export const shouldOfferTrialReminder = ({
  reminderAt,
  isAskable,
  canInterrupt,
  isPaywallVisible,
  isOverlayUp,
  wasOffered,
  now,
}: {
  reminderAt: number | null
  isAskable: boolean
  canInterrupt: boolean
  isPaywallVisible: boolean
  isOverlayUp: boolean
  wasOffered: boolean
  now: number
}): boolean =>
  reminderAt !== null &&
  reminderAt > now &&
  isAskable &&
  canInterrupt &&
  !isPaywallVisible &&
  !isOverlayUp &&
  !wasOffered
