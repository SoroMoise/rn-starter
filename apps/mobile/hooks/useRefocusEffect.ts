import { useFocusEffect } from 'expo-router'
import { useCallback, useRef } from 'react'

// Runs each time the screen is focused again, not at the focus that comes with its mount: what
// the mount has just read is not read a second time. The flag drops where the focus is answered,
// never in an effect of its own: expo-router's useFocusEffect waits one render for its navigation
// object, so every mount effect has run before the first focus is told and a flag cleared there
// skips nothing.
export function useRefocusEffect(effect: () => void): void {
  const isMountFocusRef = useRef(true)

  useFocusEffect(
    useCallback(() => {
      if (isMountFocusRef.current) {
        isMountFocusRef.current = false
        return
      }
      effect()
    }, [effect])
  )
}
