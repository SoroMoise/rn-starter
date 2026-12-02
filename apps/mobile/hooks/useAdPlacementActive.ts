import { useCanServeAd } from '@/hooks/useCanServeAd'
import { useAdFree } from '@/providers/AdFreeProvider'
import { remoteTuning } from '@/services/api/remoteTuning'

export function useAdPlacementActive({
  unitId,
  enabled = true,
}: {
  unitId: string | null
  enabled?: boolean
}): boolean {
  const canServe = useCanServeAd({ unitId, enabled: enabled && remoteTuning.areBannersOn() })
  const { isAdFreeActive } = useAdFree()

  return canServe && !isAdFreeActive
}
