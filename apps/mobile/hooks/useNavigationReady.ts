import { useNavigationContainerRef } from 'expo-router'
import { useCallback, useSyncExternalStore } from 'react'

export function useNavigationReady(): boolean {
  const navigationRef = useNavigationContainerRef()
  const subscribe = useCallback(
    (onReady: () => void) => navigationRef.addListener('ready', onReady),
    [navigationRef]
  )
  const isReady = useCallback(() => navigationRef.isReady(), [navigationRef])
  return useSyncExternalStore(subscribe, isReady)
}
