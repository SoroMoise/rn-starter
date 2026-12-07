import { ThemedText } from '@/components/ui/ThemedText'
import { APP_WEBSITE_URL } from '@/constants/legal'
import { openExternalLink } from '@/utils/linking'
import Constants from 'expo-constants'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

export function SettingsFooter() {
  const { t } = useTranslation()

  return (
    <View className="mt-2 items-center px-4">
      <Pressable
        onPress={() => void openExternalLink({ url: APP_WEBSITE_URL })}
        accessibilityRole="link"
        hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
        className="active:opacity-60">
        <ThemedText
          variant="caption"
          color="muted"
          className="leading-[1.0625rem]"
          style={{ fontVariant: ['tabular-nums'] }}>
          {`${t('settings.version')} ${Constants.expoConfig?.version ?? ''}`}
        </ThemedText>
      </Pressable>
    </View>
  )
}
