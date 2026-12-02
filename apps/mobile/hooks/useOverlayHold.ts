import { useOverlayStore } from '@/stores/overlayStore'
import { useEffect } from 'react'

export function useOverlayHold(isVisible: boolean): void {
  useEffect(() => {
    if (!isVisible) return
    const { hold, release } = useOverlayStore.getState()
    hold()
    return release
  }, [isVisible])
}
