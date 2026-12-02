import { GradientButton } from '@/components/ui/GradientButton'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { ThemedText } from '@/components/ui/ThemedText'
import { GRADIENTS } from '@/constants/uiColors'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, View } from 'react-native'

type ConfirmDialogProps = {
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation()
  const cancel = { label: cancelLabel ?? t('common.cancel'), onPress: onCancel }
  const confirm = { label: confirmLabel, onPress: onConfirm }
  const [quiet, lead] = destructive ? [confirm, cancel] : [cancel, confirm]

  return (
    <ModalDialog
      visible={visible}
      onClose={onCancel}
      title={title}
      showCloseButton={false}
      footer={
        <View className="flex-row flex-wrap items-center justify-end gap-2 px-5 pb-5 pt-4">
          <Pressable
            onPress={quiet.onPress}
            accessibilityRole="button"
            className="min-h-[44px] justify-center rounded-full px-4 active:opacity-60">
            <ThemedText variant="button" color={destructive ? 'error' : 'primary'}>
              {quiet.label}
            </ThemedText>
          </Pressable>
          <GradientButton
            onPress={lead.onPress}
            accessibilityLabel={lead.label}
            colors={GRADIENTS.cta}
            style={styles.leadButton}
            gradientStyle={styles.leadGradient}>
            <ThemedText variant="button" color="inverse" align="center">
              {lead.label}
            </ThemedText>
          </GradientButton>
        </View>
      }>
      <View className="px-5">
        <ThemedText variant="body" color="muted">
          {message}
        </ThemedText>
      </View>
    </ModalDialog>
  )
}

const styles = StyleSheet.create({
  leadButton: {
    height: 44,
    borderRadius: 22,
  },
  leadGradient: {
    paddingHorizontal: 20,
  },
})
