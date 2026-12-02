import { useThemeColor } from '@/components/Themed'
import { GradientButton } from '@/components/ui/GradientButton'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { ThemedText } from '@/components/ui/ThemedText'
import { UI_CONFIG } from '@/constants/config'
import palette from '@/constants/palette'
import { GRADIENTS } from '@/constants/uiColors'
import { useInAppUpdate } from '@/hooks/useInAppUpdate'
import { useThemedColor } from '@/hooks/useThemedColor'
import { triggerLight } from '@/utils/haptics'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native'
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const ISLAND_GAP = 6

export function AppUpdateIsland() {
  const { t } = useTranslation()
  const colors = useThemeColor()
  const isDark = useThemedColor()
  const insets = useSafeAreaInsets()
  const { isReadyToRestart, restart, dismiss } = useInAppUpdate()
  const [isOpen, setOpen] = useState(false)
  const title = t('appUpdate.ready.title')
  const restartLabel = t('appUpdate.ready.restart')

  useEffect(() => {
    if (isReadyToRestart) AccessibilityInfo.announceForAccessibility(title)
  }, [isReadyToRestart, title])

  useEffect(() => {
    if (!isReadyToRestart) setOpen(false)
  }, [isReadyToRestart])

  const open = useCallback(() => {
    triggerLight()
    setOpen(true)
  }, [])

  const close = useCallback(() => setOpen(false), [])

  const later = useCallback(() => {
    setOpen(false)
    dismiss()
  }, [dismiss])

  if (!isReadyToRestart) return null

  const actionColor = isDark ? palette.accent[700] : palette.accent[300]

  return (
    <>
      {isOpen ? null : (
        <Animated.View
          entering={FadeInUp.duration(260)}
          exiting={FadeOutUp.duration(200)}
          pointerEvents="box-none"
          className="absolute inset-x-4 z-[9997] items-center"
          style={{ top: insets.top + ISLAND_GAP }}>
          <View
            style={styles.island}
            className="flex-row items-center rounded-[1.375rem] bg-ink-light dark:bg-ink-dark">
            <Pressable
              onPress={open}
              accessibilityRole="button"
              accessibilityLabel={title}
              accessibilityHint={t('appUpdate.ready.openHint')}
              className="min-h-[44px] shrink flex-row items-center gap-2 py-2 pe-2.5 ps-3.5 active:opacity-70">
              <Ionicons
                name="arrow-down"
                size={16}
                color={actionColor}
                importantForAccessibility="no"
              />
              <ThemedText
                variant="label"
                weight="semibold"
                color="inherit"
                className="shrink text-surface-light dark:text-surface-dark">
                {title}
              </ThemedText>
            </Pressable>
            <View
              importantForAccessibility="no"
              className="h-4 w-px bg-surface-light/30 dark:bg-surface-dark/20"
            />
            <Pressable
              onPress={restart}
              accessibilityRole="button"
              accessibilityLabel={restartLabel}
              className="min-h-[44px] justify-center py-2 pe-4 ps-2.5 active:opacity-70">
              <ThemedText
                variant="label"
                weight="bold"
                color="inherit"
                className="text-accent-300 dark:text-accent-700">
                {restartLabel}
              </ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      )}

      <ModalDialog
        visible={isOpen}
        onClose={close}
        title={title}
        showCloseButton={false}
        icon={
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-accent-50 dark:bg-white/10">
            <Ionicons
              name="arrow-down"
              size={22}
              color={colors.primary}
              importantForAccessibility="no"
            />
          </View>
        }
        footer={
          <View className="flex-row flex-wrap items-center justify-end gap-2 px-5 pb-5 pt-4">
            <Pressable
              onPress={later}
              accessibilityRole="button"
              className="min-h-[44px] justify-center rounded-full px-4 active:opacity-60">
              <ThemedText variant="button" color="primary">
                {t('appUpdate.ready.later')}
              </ThemedText>
            </Pressable>
            <GradientButton
              onPress={restart}
              accessibilityLabel={restartLabel}
              colors={GRADIENTS.cta}
              style={styles.restartButton}
              gradientStyle={styles.restartGradient}>
              <ThemedText variant="button" color="inverse" align="center">
                {restartLabel}
              </ThemedText>
            </GradientButton>
          </View>
        }>
        <View className="px-5">
          <ThemedText variant="body" color="muted">
            {t('appUpdate.ready.body')}
          </ThemedText>
        </View>
      </ModalDialog>
    </>
  )
}

const styles = StyleSheet.create({
  island: {
    maxWidth: UI_CONFIG.MAX_CONTENT_WIDTH,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  restartButton: {
    height: 44,
    borderRadius: 22,
  },
  restartGradient: {
    paddingHorizontal: 20,
  },
})
