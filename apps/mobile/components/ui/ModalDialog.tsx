import { ThemedText } from '@/components/ui/ThemedText'
import { UI_CONFIG } from '@/constants/config'
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight'
import { useOverlayHold } from '@/hooks/useOverlayHold'
import { ModalToastViewport } from '@/providers/ToastProvider'
import { triggerLight } from '@utils/haptics'
import React, { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, TouchableOpacity, View, useWindowDimensions } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

const MAX_HEIGHT_RATIO = 0.86

interface ModalDialogProps {
  visible: boolean
  onClose: () => void
  title: string
  subtitle?: string
  icon?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  showCloseButton?: boolean
}

export function ModalDialog({
  visible,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  showCloseButton = true,
}: ModalDialogProps) {
  const { t } = useTranslation()
  const { height } = useWindowDimensions()
  const keyboardHeight = useKeyboardHeight({ enabled: visible })
  useOverlayHold(visible)

  const availableHeight = height - keyboardHeight

  const handleClose = useCallback(() => {
    triggerLight()
    onClose()
  }, [onClose])

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Pressable
          className="absolute inset-0 bg-black/50"
          onPress={handleClose}
          accessible={false}
          importantForAccessibility="no"
        />

        <View
          pointerEvents="box-none"
          style={{ paddingBottom: keyboardHeight }}
          className="flex-1 justify-center px-5">
          <View
            style={{
              maxWidth: UI_CONFIG.MAX_CONTENT_WIDTH,
              maxHeight: availableHeight * MAX_HEIGHT_RATIO,
            }}
            className="w-full shrink self-center overflow-hidden rounded-3xl bg-screen-light dark:bg-screen-dark">
            <View className="flex-row items-start justify-between px-5 pb-3 pt-5">
              <View className="flex-1 pe-3">
                {icon ? <View className="mb-3">{icon}</View> : null}
                <ThemedText variant="title">{title}</ThemedText>
                {subtitle ? (
                  <ThemedText variant="label" color="muted" className="mt-0.5">
                    {subtitle}
                  </ThemedText>
                ) : null}
              </View>

              {showCloseButton ? (
                <TouchableOpacity
                  onPress={handleClose}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.close')}
                  className="h-8 w-8 items-center justify-center rounded-full bg-fill-light dark:bg-fill-dark">
                  <ThemedText
                    color="inherit"
                    importantForAccessibility="no"
                    className="text-lg text-secondary-light dark:text-secondary-dark">
                    ✕
                  </ThemedText>
                </TouchableOpacity>
              ) : null}
            </View>

            {children}

            {footer}
          </View>
        </View>

        <ModalToastViewport active={visible} />
      </GestureHandlerRootView>
    </Modal>
  )
}
