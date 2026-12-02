import { AD_REWARDED_FREE_DURATION_MINUTES, AD_REWARDED_FREE_MAX_MINUTES } from '@/constants/admob'

export type FreeTier = {
  adFreeMinutes: number
}

export const DEFAULT_FREE_TIER: FreeTier = {
  adFreeMinutes: AD_REWARDED_FREE_DURATION_MINUTES,
}

export const FREE_TIER_BOUNDS: Record<keyof FreeTier, { min: number; max: number }> = {
  adFreeMinutes: { min: 5, max: AD_REWARDED_FREE_MAX_MINUTES },
}
