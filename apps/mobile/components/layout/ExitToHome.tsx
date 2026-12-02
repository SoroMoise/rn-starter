import { useNavigationReady } from '@/hooks/useNavigationReady'
import { resetToHome } from '@utils/navigation'
import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'

export function ExitToHome() {
  const isNavigationReady = useNavigationReady()
  useFocusEffect(
    useCallback(() => {
      if (isNavigationReady) resetToHome()
    }, [isNavigationReady])
  )
  return null
}
