import Ionicons from '@expo/vector-icons/Ionicons'
import { DirectionalIcon } from '@/components/ui/DirectionalIcon'
import { useThemeColor } from '@/components/Themed'
import { TouchableOpacity, View } from 'react-native'

import { ThemedText } from '@/components/ui/ThemedText'

export type SettingsLinkRowProps = {
  icon: keyof typeof Ionicons.glyphMap
  label: string
  onPress: () => void
  role?: 'link' | 'button'
}

export function SettingsLinkRow({ icon, label, onPress, role = 'link' }: SettingsLinkRowProps) {
  const colors = useThemeColor()

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={label}
      className="min-h-[52px] flex-row items-center px-4 py-2"
      activeOpacity={0.6}>
      <View className="mr-3 h-9 w-9 items-center justify-center">
        <Ionicons name={icon} size={18} color={colors.secondary} importantForAccessibility="no" />
      </View>
      <ThemedText variant="body" color="secondary" weight="medium" className="flex-1">
        {label}
      </ThemedText>
      <DirectionalIcon name="chevron-forward" size={16} color={colors.faint} />
    </TouchableOpacity>
  )
}
