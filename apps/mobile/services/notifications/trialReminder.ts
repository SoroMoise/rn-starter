const DAY_MS = 24 * 60 * 60 * 1000

const TRIAL_REMINDER = {
  longTrialDays: 5,
  longTrialLeadDays: 2,
  shortTrialDays: 3,
  shortTrialLeadDays: 1,
} as const

export type TrialPeriod = { startedAtMs: number; endsAtMs: number }

const leadDaysFor = (trialDays: number): number | null => {
  if (trialDays >= TRIAL_REMINDER.longTrialDays) return TRIAL_REMINDER.longTrialLeadDays
  if (trialDays >= TRIAL_REMINDER.shortTrialDays) return TRIAL_REMINDER.shortTrialLeadDays
  return null
}

export const trialReminderAt = ({ startedAtMs, endsAtMs }: TrialPeriod): number | null => {
  const leadDays = leadDaysFor(Math.round((endsAtMs - startedAtMs) / DAY_MS))
  return leadDays === null ? null : endsAtMs - leadDays * DAY_MS
}
