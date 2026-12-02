import { Divider, Section, SectionContent } from '@/components/settings/SettingsSection'
import { SettingsRow } from '@/components/ui/SettingsRow'
import { SlidingSelector } from '@/components/ui/SlidingSelector'
import { ThemedText } from '@/components/ui/ThemedText'
import { analyticsService } from '@/services/api/analyticsService'
import { useSettingsStore } from '@/stores/settingsStore'
import type { ThemeMode, ThemeOption } from '@/types'
import { getLanguageByCode } from '@constants/languages'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

interface DisplaySectionProps {
  onOpenLanguagePicker: () => void
}

export function DisplaySection({ onOpenLanguagePicker }: DisplaySectionProps) {
  const { t } = useTranslation()
  const theme = useSettingsStore((s) => s.settings.theme)
  const language = useSettingsStore((s) => s.settings.language)
  const updateSetting = useSettingsStore((s) => s.updateSetting)
  const activeLanguage = getLanguageByCode(language)

  const handleThemeChange = (next: ThemeMode) => {
    analyticsService.track('settings_theme_changed', { theme: next, previous_theme: theme })
    updateSetting('theme', next)
  }

  const themeOptions: ThemeOption[] = [
    { value: 'light', label: t('settings.themeLight'), icon: 'sunny-outline', activeIcon: 'sunny' },
    { value: 'dark', label: t('settings.themeDark'), icon: 'moon-outline', activeIcon: 'moon' },
    {
      value: 'auto',
      label: t('settings.themeAuto'),
      icon: 'phone-portrait-outline',
      activeIcon: 'phone-portrait',
    },
  ]

  return (
    <Section>
      <SectionContent>
        <SlidingSelector
          options={themeOptions}
          value={theme}
          onChange={handleThemeChange}
          variant="accent"
        />
        <Divider />
        <SettingsRow
          icon="language"
          title={t('settings.language')}
          accessory={
            <View className="flex-row items-center gap-1.5">
              <ThemedText color="inherit" className="text-lg">
                {activeLanguage?.flag}
              </ThemedText>
              <ThemedText variant="label" color="muted" weight="normal">
                {activeLanguage?.nativeName}
              </ThemedText>
            </View>
          }
          onPress={onOpenLanguagePicker}
        />
      </SectionContent>
    </Section>
  )
}
