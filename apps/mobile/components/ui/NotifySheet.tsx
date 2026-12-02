import { useThemeColor } from '@/components/Themed'
import { GradientButton } from '@/components/ui/GradientButton'
import { ModalBottomSheet, type ModalBottomSheetRef } from '@/components/ui/ModalBottomSheet'
import { ThemedText } from '@/components/ui/ThemedText'
import { GRADIENTS } from '@/constants/uiColors'
import { triggerLight } from '@/utils/haptics'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type NotifySheetProps = {
  visible: boolean
  title: string
  body: string
  onClose: (answer: { turnOn: boolean }) => void
}

export function NotifySheet({ visible, title, body, onClose }: NotifySheetProps) {
  const { t } = useTranslation()
  const colors = useThemeColor()
  const insets = useSafeAreaInsets()
  const sheetRef = useRef<ModalBottomSheetRef>(null)
  const turnOnRef = useRef(false)
  const turnOnLabel = t('notifySheet.turnOn')

  const handleClosed = useCallback(() => {
    const turnOn = turnOnRef.current
    turnOnRef.current = false
    onClose({ turnOn })
  }, [onClose])

  const turnOn = useCallback(() => {
    triggerLight()
    turnOnRef.current = true
    sheetRef.current?.close()
  }, [])

  const notNow = useCallback(() => {
    triggerLight()
    sheetRef.current?.close()
  }, [])

  return (
    <ModalBottomSheet
      ref={sheetRef}
      visible={visible}
      onClose={handleClosed}
      title=""
      showCloseButton={false}
      compact>
      <View className="items-center px-6 pt-3" style={{ paddingBottom: insets.bottom + 20 }}>
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-accent-100 dark:bg-accent-400/15">
          <Ionicons
            name="notifications-outline"
            size={28}
            color={colors.primary}
            importantForAccessibility="no"
          />
        </View>
        <ThemedText variant="title" align="center" className="mt-3.5">
          {title}
        </ThemedText>
        <ThemedText variant="body" color="muted" align="center" className="mt-1.5">
          {body}
        </ThemedText>

        <GradientButton
          onPress={turnOn}
          colors={GRADIENTS.cta}
          style={{ height: 56, borderRadius: 14, marginTop: 24, alignSelf: 'stretch' }}
          accessibilityLabel={turnOnLabel}>
          <ThemedText variant="buttonLarge" color="inverse" align="center">
            {turnOnLabel}
          </ThemedText>
        </GradientButton>

        <Pressable
          onPress={notNow}
          accessibilityRole="button"
          className="mt-1.5 min-h-[44px] items-center justify-center self-stretch py-2 active:opacity-60">
          <ThemedText variant="button" color="muted">
            {t('notifySheet.notNow')}
          </ThemedText>
        </Pressable>
      </View>
    </ModalBottomSheet>
  )
}
