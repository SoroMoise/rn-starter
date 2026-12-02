import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps } from 'react'
import { useCallback, useEffect, useRef } from 'react'
import { I18nManager, TouchableOpacity, View } from 'react-native'

import { useThemeColor } from '@/components/Themed'
import { ThemedText } from '@/components/ui/ThemedText'
import { UI_COLORS } from '@/constants/uiColors'
import { useThemedColor } from '@/hooks/useThemedColor'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

type IoniconName = ComponentProps<typeof Ionicons>['name']

type SlidingOption<T extends string | number> = {
  value: T
  label: string
  icon?: IoniconName
  activeIcon?: IoniconName
}

type SlidingSelectorProps<T extends string | number> = {
  options: SlidingOption<T>[]
  value: T
  onChange: (value: T) => void
  variant: 'accent' | 'white'
}

const SNAP_SPRING = { damping: 50, stiffness: 250 }
const PULL_SPRING = { damping: 15, stiffness: 150 }
const STRETCH_RATIO = 7

const INLINE_DIRECTION = I18nManager.isRTL ? -1 : 1

const INACTIVE_TEXT = 'text-muted-light dark:text-muted-dark'

const STYLES = {
  accent: {
    container: 'flex-row rounded-2xl bg-surface-light p-1.5 dark:bg-surface-dark',
    indicator: 'rounded-xl bg-accent-600 dark:border dark:border-accent-400',
    itemPadding: 'py-3',
    activeText: 'text-white',
    activeIconColor: { dark: '#ffffff', light: '#ffffff' },
  },
  white: {
    container: 'flex-row rounded-xl bg-screen-light p-1 dark:bg-screen-dark',
    indicator:
      'rounded-lg border border-control-light bg-surface-light dark:border-control-dark dark:bg-surface-dark',
    itemPadding: 'py-2',
    activeText: 'text-accent-700 dark:text-accent-300',
    activeIconColor: { dark: UI_COLORS.accent[300], light: UI_COLORS.accent[700] },
  },
} as const

export function SlidingSelector<T extends string | number>({
  options,
  value,
  onChange,
  variant,
}: SlidingSelectorProps<T>) {
  const isDark = useThemedColor()
  const colors = useThemeColor()
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  )

  const indicatorX = useSharedValue(0)
  const indicatorWidth = useSharedValue(0)
  const indicatorScale = useSharedValue(1)
  const layoutReady = useSharedValue(0)

  const pressHandledRef = useRef(false)
  const pressOutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const selectedIndexRef = useRef(selectedIndex)
  selectedIndexRef.current = selectedIndex
  const itemWidthRef = useRef(0)

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: INLINE_DIRECTION * indicatorX.value },
      { scale: indicatorScale.value },
    ],
    width: indicatorWidth.value,
    opacity: layoutReady.value,
  }))

  const handleLayout = useCallback(
    (width: number) => {
      const iw = width / options.length
      itemWidthRef.current = iw
      indicatorX.value = selectedIndexRef.current * iw
      indicatorWidth.value = iw
      layoutReady.value = 1
    },
    [options.length, indicatorX, indicatorWidth, layoutReady]
  )

  const handlePressIn = useCallback(
    (index: number) => {
      const iw = itemWidthRef.current
      pressHandledRef.current = false
      if (index === selectedIndexRef.current || iw === 0) {
        if (index === selectedIndexRef.current) {
          indicatorScale.value = withSpring(0.92)
        }
        return
      }

      const currentX = selectedIndexRef.current * iw
      const stretch = STRETCH_RATIO

      if (index > selectedIndexRef.current) {
        indicatorWidth.value = withSpring(iw + stretch, PULL_SPRING)
      } else {
        indicatorX.value = withSpring(currentX - stretch, PULL_SPRING)
        indicatorWidth.value = withSpring(iw + stretch, PULL_SPRING)
      }
    },
    [indicatorX, indicatorWidth, indicatorScale]
  )

  const handlePress = useCallback(
    (index: number, optionValue: T) => {
      const iw = itemWidthRef.current
      pressHandledRef.current = true
      onChange(optionValue)
      indicatorX.value = withSpring(index * iw, SNAP_SPRING)
      indicatorWidth.value = withSpring(iw, SNAP_SPRING)
    },
    [onChange, indicatorX, indicatorWidth]
  )

  const handlePressOut = useCallback(
    (index: number) => {
      if (index === selectedIndexRef.current) {
        indicatorScale.value = withSpring(1)
        return
      }
      pressOutTimerRef.current = setTimeout(() => {
        if (!pressHandledRef.current) {
          const iw = itemWidthRef.current
          indicatorX.value = withSpring(selectedIndexRef.current * iw, SNAP_SPRING)
          indicatorWidth.value = withSpring(iw, SNAP_SPRING)
        }
      }, 10)
    },
    [indicatorX, indicatorWidth, indicatorScale]
  )

  useEffect(() => {
    const iw = itemWidthRef.current
    if (iw === 0) return
    indicatorX.value = withSpring(selectedIndex * iw, SNAP_SPRING)
    indicatorWidth.value = withSpring(iw, SNAP_SPRING)
  }, [selectedIndex, indicatorX, indicatorWidth])

  useEffect(() => {
    return () => {
      if (pressOutTimerRef.current !== null) {
        clearTimeout(pressOutTimerRef.current)
      }
    }
  }, [])

  const s = STYLES[variant]

  return (
    <View className={s.container} accessibilityRole="radiogroup">
      <View className="flex-1 flex-row" onLayout={(e) => handleLayout(e.nativeEvent.layout.width)}>
        <Animated.View
          className={`absolute bottom-0 start-0 top-0 ${s.indicator}`}
          style={indicatorStyle}
        />
        {options.map((option, index) => {
          const isSelected = option.value === value
          return (
            <TouchableOpacity
              key={String(option.value)}
              onPressIn={() => handlePressIn(index)}
              onPress={() => handlePress(index, option.value)}
              onPressOut={() => handlePressOut(index)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={option.label}
              className={`min-h-[44px] flex-1 flex-row items-center justify-center gap-2 ${s.itemPadding}`}
              activeOpacity={1}>
              {option.icon && option.activeIcon && (
                <Ionicons
                  name={isSelected ? option.activeIcon : option.icon}
                  importantForAccessibility="no"
                  size={17}
                  color={isSelected ? s.activeIconColor[isDark ? 'dark' : 'light'] : colors.muted}
                />
              )}
              <ThemedText
                variant="label"
                weight="semibold"
                color="inherit"
                align="center"
                className={`shrink ${isSelected ? s.activeText : INACTIVE_TEXT}`}>
                {option.label}
              </ThemedText>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}
