import { useThemeColor } from '@/components/Themed'
import { ThemedText } from '@/components/ui/ThemedText'
import { UI_COLORS } from '@/constants/uiColors'
import { useScreenReaderEnabled } from '@/hooks/useScreenReaderEnabled'
import { triggerError, triggerSuccess, triggerWarning } from '@/utils/haptics'
import Ionicons from '@expo/vector-icons/Ionicons'
import React, { ComponentProps, useCallback, useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Pressable, useWindowDimensions, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastAction {
  label: string
  onPress: () => void
}

interface ToastProps {
  message: string
  type?: ToastType
  visible: boolean
  onHide: () => void
  duration?: number
  action?: ToastAction
}

const SPRING_CONFIG = { damping: 25, stiffness: 300 }

export function Toast({
  message,
  type = 'success',
  visible,
  onHide,
  duration = 3000,
  action,
}: ToastProps) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const isScreenReaderOn = useScreenReaderEnabled()
  const waitsForUser = Boolean(action) && isScreenReaderOn
  const waitsForUserRef = useRef(waitsForUser)
  waitsForUserRef.current = waitsForUser
  const colors = useThemeColor()
  const { width: screenWidth } = useWindowDimensions()

  const translateY = useSharedValue(100)
  const translateX = useSharedValue(0)
  const opacity = useSharedValue(0)
  const scale = useSharedValue(1)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const timerGenerationRef = useRef(0)

  const cancelTimer = useCallback(() => {
    timerGenerationRef.current += 1
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    const generation = ++timerGenerationRef.current
    if (waitsForUserRef.current) return
    void AccessibilityInfo.getRecommendedTimeoutMillis(duration)
      .catch(() => duration)
      .then((visibleMs) => {
        if (generation !== timerGenerationRef.current) return
        timerRef.current = setTimeout(() => {
          translateY.value = withSpring(100, { damping: 20, stiffness: 300 })
          opacity.value = withTiming(0, { duration: 200 }, (finished) => {
            if (finished) scheduleOnRN(onHide)
          })
        }, visibleMs)
      })
  }, [duration, onHide, opacity, translateY])

  useEffect(() => {
    if (waitsForUser) cancelTimer()
  }, [waitsForUser, cancelTimer])

  const dismiss = useCallback(() => {
    cancelTimer()
    translateY.value = withSpring(100, { damping: 20, stiffness: 300 })
    opacity.value = withTiming(0, { duration: 200 }, (finished) => {
      if (finished) scheduleOnRN(onHide)
    })
  }, [cancelTimer, onHide, opacity, translateY])

  const onActionPress = useCallback(() => {
    action?.onPress()
    dismiss()
  }, [action, dismiss])

  useEffect(() => {
    if (!visible) return

    cancelTimer()
    translateX.value = 0
    scale.value = 1
    translateY.value = 100

    if (type === 'error') triggerError()
    else if (type === 'warning') triggerWarning()
    else if (type === 'success') triggerSuccess()

    translateY.value = withSpring(0, { damping: 30, stiffness: 250 })
    opacity.value = withTiming(1, { duration: 300 })
    AccessibilityInfo.announceForAccessibility(message)

    startTimer()

    return () => cancelTimer()
  }, [visible, message, type, cancelTimer, startTimer, opacity, scale, translateX, translateY])

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onBegin(() => {
          runOnJS(cancelTimer)()
        })
        .onChange((event) => {
          translateX.value = event.translationX
          translateY.value = Math.max(0, event.translationY)
          const dist = Math.sqrt(event.translationX ** 2 + event.translationY ** 2)
          scale.value = Math.max(0.93, 1 - dist / 1800)
        })
        .onFinalize((event) => {
          const horizDistThreshold = screenWidth * 0.35
          const shouldDismissRight =
            event.translationX > horizDistThreshold || event.velocityX > 400
          const shouldDismissLeft =
            event.translationX < -horizDistThreshold || event.velocityX < -400
          const shouldDismissDown = event.translationY > 60 || event.velocityY > 300

          if (shouldDismissRight) {
            scale.value = withSpring(1, SPRING_CONFIG)
            translateX.value = withSpring(screenWidth * 1.3, SPRING_CONFIG)
            opacity.value = withTiming(0, { duration: 220 }, (finished) => {
              if (finished) scheduleOnRN(onHide)
            })
          } else if (shouldDismissLeft) {
            scale.value = withSpring(1, SPRING_CONFIG)
            translateX.value = withSpring(-screenWidth * 1.3, SPRING_CONFIG)
            opacity.value = withTiming(0, { duration: 220 }, (finished) => {
              if (finished) scheduleOnRN(onHide)
            })
          } else if (shouldDismissDown) {
            scale.value = withSpring(1, SPRING_CONFIG)
            translateY.value = withSpring(150, { damping: 20, stiffness: 300 })
            opacity.value = withTiming(0, { duration: 220 }, (finished) => {
              if (finished) scheduleOnRN(onHide)
            })
          } else {
            translateX.value = withSpring(0, SPRING_CONFIG)
            translateY.value = withSpring(0, { damping: 20, stiffness: 250 })
            scale.value = withSpring(1, SPRING_CONFIG)
            runOnJS(startTimer)()
          }
        }),
    [cancelTimer, startTimer, onHide, screenWidth, opacity, scale, translateX, translateY]
  )

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }))

  if (!visible) return null

  type IoniconsName = ComponentProps<typeof Ionicons>['name']

  const getIconConfig = (): { name: IoniconsName; color: string } => {
    switch (type) {
      case 'success':
        return { name: 'checkmark-circle', color: UI_COLORS.success[600] }
      case 'error':
        return { name: 'close-circle', color: '#ef4444' }
      case 'warning':
        return { name: 'warning', color: '#d97706' }
      case 'info':
        return { name: 'information-circle', color: colors.primary }
      default:
        return { name: 'checkmark-circle', color: UI_COLORS.success[600] }
    }
  }

  const iconConfig = getIconConfig()

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        className="absolute inset-x-4 z-[9999]"
        style={[animatedStyle, { bottom: insets.bottom + 20 }]}>
        <View
          className="flex-row items-center rounded-2xl border border-line-light bg-surface-light/95 px-5 py-4 shadow-2xl dark:border-line-dark dark:bg-surface-dark/95"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.25,
            shadowRadius: 16,
            elevation: 12,
          }}>
          <View accessible accessibilityRole="alert" className="flex-1 flex-row items-center">
            <Ionicons
              name={iconConfig.name}
              size={28}
              color={iconConfig.color}
              importantForAccessibility="no"
            />
            <ThemedText variant="body" weight="medium" className="ml-3 flex-1">
              {message}
            </ThemedText>
          </View>
          {action ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={onActionPress}
              hitSlop={8}
              className="ml-3 min-h-[44px] justify-center rounded-xl px-3 active:opacity-60">
              <ThemedText
                variant="body"
                weight="semibold"
                className="text-accent-700 dark:text-accent-400">
                {action.label}
              </ThemedText>
            </Pressable>
          ) : null}
          {waitsForUser ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={dismiss}
              className="ml-1 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl active:opacity-60">
              <Ionicons name="close" size={22} color={colors.ink} importantForAccessibility="no" />
            </Pressable>
          ) : null}
        </View>
      </Animated.View>
    </GestureDetector>
  )
}
