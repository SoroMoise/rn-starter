import { GradientButton } from '@/components/ui/GradientButton'
import { ThemedText } from '@/components/ui/ThemedText'
import { GRADIENTS } from '@/constants/uiColors'
import Ionicons from '@expo/vector-icons/Ionicons'
import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, View } from 'react-native'

const STAR_COUNT = 5

type AppRatingModalProps = {
  visible: boolean
  onRate: (stars: number) => void
  onLater: () => void
  onDecline: () => void
}

export function AppRatingModal({ visible, onRate, onLater, onDecline }: AppRatingModalProps) {
  const { t } = useTranslation()
  const [selectedRating, setSelectedRating] = useState(0)

  useEffect(() => {
    if (!visible) setSelectedRating(0)
  }, [visible])

  const handleStarPress = useCallback((index: number) => {
    setSelectedRating(index + 1)
  }, [])

  const handleSubmit = useCallback(() => {
    if (selectedRating === 0) return
    onRate(selectedRating)
  }, [selectedRating, onRate])

  const isDisabled = selectedRating === 0

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onLater}>
      <Pressable className="flex-1 items-center justify-center bg-black/50 px-6" onPress={onLater}>
        <Pressable
          className="w-full gap-4 rounded-2xl bg-surface-light p-6 dark:bg-surface-dark"
          onPress={(e) => e.stopPropagation()}>
          <ThemedText variant="heading" align="center">
            {t('appRating.title')}
          </ThemedText>

          <ThemedText variant="body" color="muted" align="center">
            {t('appRating.message')}
          </ThemedText>

          <View className="flex-row justify-center gap-2">
            {Array.from({ length: STAR_COUNT }, (_, index) => (
              <Pressable key={index} onPress={() => handleStarPress(index)} className="p-1">
                <Ionicons
                  name={index < selectedRating ? 'star' : 'star-outline'}
                  size={40}
                  color="#d97706"
                />
              </Pressable>
            ))}
          </View>

          <GradientButton
            onPress={handleSubmit}
            disabled={isDisabled}
            colors={GRADIENTS.cta}
            style={{ borderRadius: 12 }}
            gradientStyle={{ paddingVertical: 14 }}>
            <ThemedText variant="button" color="inverse">
              {t('appRating.rateButton')}
            </ThemedText>
          </GradientButton>

          <View className="flex-row gap-3">
            <Pressable
              onPress={onLater}
              className="flex-1 items-center rounded-xl border border-line-light py-3 dark:border-line-dark">
              <ThemedText variant="label" weight="semibold">
                {t('appRating.laterButton')}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={onDecline}
              className="flex-1 items-center rounded-xl border border-line-light py-3 dark:border-line-dark">
              <ThemedText variant="label" weight="semibold">
                {t('appRating.declineButton')}
              </ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
