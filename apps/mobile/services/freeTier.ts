import { DEFAULT_FREE_TIER, FREE_TIER_BOUNDS, type FreeTier } from '@/constants/freeTier'
import { remoteConfigService } from '@/services/api/remoteConfigService'
import { remoteTuning } from '@/services/api/remoteTuning'
import { freeTierStorage } from '@/services/storage/domains/freeTier'

const FIELDS = Object.keys(FREE_TIER_BOUNDS) as (keyof FreeTier)[]

export const isValidFreeTier = (value: unknown): value is FreeTier => {
  if (typeof value !== 'object' || value === null) return false
  const tier = value as Record<string, unknown>
  return FIELDS.every((field) => {
    const figure = tier[field]
    const { min, max } = FREE_TIER_BOUNDS[field]
    return typeof figure === 'number' && Number.isInteger(figure) && figure >= min && figure <= max
  })
}

let session: FreeTier | null = null

// Fixed at its first read: what states a figure and what enforces it must agree for the whole
// session, and Remote Config holds nothing of this launch's until it is activated.
export const freeTier = (): FreeTier => {
  if (session) return session
  const stored = freeTierStorage.read()
  session = isValidFreeTier(stored) ? stored : DEFAULT_FREE_TIER
  return session
}

export const syncFreeTier = async (): Promise<void> => {
  await remoteConfigService.init()
  const isFirstSync = freeTierStorage.read() === null
  if (isFirstSync && !(await remoteConfigService.activateFetched())) return
  if (!remoteConfigService.isActivated()) return
  const activated = remoteTuning.activatedFreeTier()
  freeTierStorage.write(isValidFreeTier(activated) ? activated : DEFAULT_FREE_TIER)
}
