import { mmkv } from '../mmkv'
import { KEYS } from '../keys'

export const trialReminderStorage = {
  wasOfferedFor(trialEndsAtMs: number): boolean {
    return mmkv.getNumber(KEYS.TRIAL_REMINDER_OFFERED_FOR) === trialEndsAtMs
  },

  markOfferedFor(trialEndsAtMs: number): void {
    mmkv.set(KEYS.TRIAL_REMINDER_OFFERED_FOR, trialEndsAtMs)
  },
}
