import { useFocusEffect, useNavigation } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'

// Runs each time the screen is focused again, not at the focus that comes with its mount: what
// the mount has just read is not read a second time. The flag drops where the focus is answered,
// never in an effect of its own: expo-router's useFocusEffect waits one render for its navigation
// object, so every mount effect has run before the first focus is told and a flag cleared there
// skips nothing. A screen mounted unfocused (a preloaded tab) has no such focus to skip.
export function useRefocusEffect(effect: () => void): void {
  const navigation = useNavigation()
  const [isFocusedAtMount] = useState(() => navigation.isFocused())
  const isMountFocusRef = useRef(isFocusedAtMount)
  const effectRef = useRef(effect)

  useEffect(() => {
    effectRef.current = effect
  })

  useFocusEffect(
    useCallback(() => {
      if (isMountFocusRef.current) {
        isMountFocusRef.current = false
        return
      }
      effectRef.current()
    }, [])
  )
}
