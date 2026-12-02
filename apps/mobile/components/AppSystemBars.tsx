import { useThemedColor } from '@hooks/useThemedColor'
import { setStyle as setNavigationBarStyle } from 'expo-navigation-bar'
import { setStatusBarStyle } from 'expo-status-bar'
import { useEffect, useRef } from 'react'
import { AppState, Platform } from 'react-native'

type BarStyle = 'light' | 'dark'

interface Props {
  statusStyle?: BarStyle
  navigationStyle?: BarStyle
}

type Entry = { status?: BarStyle; navigation?: BarStyle }

const entries: Entry[] = []
let isThemeDark = false
let isListeningToAppState = false

function topmost(key: keyof Entry): BarStyle | undefined {
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const style = entries[index][key]
    if (style) return style
  }
  return undefined
}

// Written to the window on every change and every return, never compared with the last
// write: React Native's <StatusBar> skips a style it believes is set, which left dark
// icons over a forced-light screen once something else had changed the window.
function applySystemBars() {
  setStatusBarStyle(topmost('status') ?? (isThemeDark ? 'light' : 'dark'))
  if (Platform.OS !== 'android') return
  setNavigationBarStyle(topmost('navigation') ?? (isThemeDark ? 'dark' : 'light'))
}

function listenToAppState() {
  if (isListeningToAppState) return
  isListeningToAppState = true
  AppState.addEventListener('change', (state) => {
    if (state === 'active') applySystemBars()
  })
}

export function AppSystemBars({ statusStyle, navigationStyle }: Props) {
  const isDark = useThemedColor()
  const entryRef = useRef<Entry | null>(null)

  useEffect(() => {
    listenToAppState()
    const entry: Entry = {}
    entryRef.current = entry
    entries.push(entry)
    return () => {
      entries.splice(entries.indexOf(entry), 1)
      entryRef.current = null
      applySystemBars()
    }
  }, [])

  useEffect(() => {
    isThemeDark = isDark
    const entry = entryRef.current
    if (entry) {
      entry.status = statusStyle
      entry.navigation = navigationStyle
    }
    applySystemBars()
  }, [isDark, statusStyle, navigationStyle])

  return null
}
