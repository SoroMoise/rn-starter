import { KEYS } from '../keys'
import { secureMmkv } from '../secure'

export const freeTierStorage = {
  read(): unknown {
    const raw = secureMmkv.getString(KEYS.FREE_TIER)
    if (!raw) return null
    try {
      return JSON.parse(raw) as unknown
    } catch {
      return null
    }
  },

  write(tier: object): void {
    secureMmkv.set(KEYS.FREE_TIER, JSON.stringify(tier))
  },
}
