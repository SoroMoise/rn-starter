import { useThemeColor } from '@/components/Themed'
import { ThemedText } from '@/components/ui/ThemedText'
import type { Language } from '@/types'
import { LANGUAGES, type LanguageConfig } from '@constants/languages'
import Ionicons from '@expo/vector-icons/Ionicons'
import { triggerLight, triggerSelection, triggerSuccess } from '@utils/haptics'
import React, { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, TextInput, TouchableOpacity, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ModalBottomSheet, ModalBottomSheetFlatList } from './ModalBottomSheet'

const searchable = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

interface LanguagePickerProps {
  visible: boolean
  onClose: () => void
  onSelect: (language: Language) => void
  selectedLanguage: Language
}

export function LanguagePicker({
  visible,
  onClose,
  onSelect,
  selectedLanguage,
}: LanguagePickerProps) {
  const { t } = useTranslation()
  const colors = useThemeColor()
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  const filteredLanguages = useMemo(() => {
    const query = searchable(searchQuery.trim())

    if (query) {
      return LANGUAGES.filter(
        (language) =>
          searchable(language.code).includes(query) ||
          searchable(language.nativeName).includes(query)
      )
    }

    const TOP_COUNT = 5
    const index = LANGUAGES.findIndex((language) => language.code === selectedLanguage)
    if (index < TOP_COUNT) return LANGUAGES

    const reordered = [...LANGUAGES]
    const [current] = reordered.splice(index, 1)
    reordered.unshift(current)
    return reordered
  }, [searchQuery, selectedLanguage])

  const handleClose = useCallback(() => {
    setSearchQuery('')
    onClose()
  }, [onClose])

  const handleSelect = useCallback(
    (language: Language) => {
      triggerSuccess()
      onSelect(language)
      setSearchQuery('')
      onClose()
    },
    [onSelect, onClose]
  )

  const handleSearchFocus = useCallback(() => {
    setIsSearchFocused(true)
    triggerLight()
  }, [])

  const handleSearchBlur = useCallback(() => {
    setIsSearchFocused(false)
  }, [])

  const clearSearch = useCallback(() => {
    setSearchQuery('')
    triggerLight()
  }, [])

  const handleItemPress = useCallback(
    (languageCode: Language) => {
      triggerSelection()
      handleSelect(languageCode)
    },
    [handleSelect]
  )

  const renderItem = useCallback(
    ({ item }: { item: LanguageConfig }) => {
      const isSelected = item.code === selectedLanguage

      return (
        <View className="px-4">
          <Pressable
            onPress={() => handleItemPress(item.code)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={item.nativeName}
            className={`mb-2 flex-row items-center justify-between rounded-2xl px-3 py-2 shadow-sm ${
              isSelected
                ? 'bg-accent-50 shadow-accent-100 dark:bg-accent-900/30 dark:shadow-none'
                : 'bg-surface-light shadow-line-light dark:bg-surface-dark dark:shadow-none'
            } active:scale-[0.98]`}>
            <View className="flex-1 flex-row items-center gap-4">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-fill-light/50 dark:bg-fill-dark/50">
                <ThemedText color="inherit" className="text-2xl">
                  {item.flag}
                </ThemedText>
              </View>

              <View className="flex-1">
                <ThemedText variant="body" weight="bold">
                  {item.nativeName}
                </ThemedText>
                <ThemedText variant="label" color="muted" weight="normal">
                  {item.code.toUpperCase()}
                </ThemedText>
              </View>
            </View>

            {isSelected && (
              <View className="h-8 w-8 items-center justify-center rounded-full bg-accent-600">
                <Ionicons
                  name="checkmark"
                  size={20}
                  color="#ffffff"
                  importantForAccessibility="no"
                />
              </View>
            )}
          </Pressable>
        </View>
      )
    },
    [selectedLanguage, handleItemPress]
  )

  return (
    <ModalBottomSheet visible={visible} onClose={handleClose} title={t('settings.selectLanguage')}>
      <SafeAreaView edges={['bottom']} className="flex-1">
        <View className="px-4">
          <Animated.View
            className={`flex-row items-center rounded-2xl px-4 py-2 ${
              isSearchFocused
                ? 'border-2 border-accent-500 bg-surface-light shadow-md shadow-accent-200 dark:bg-surface-dark dark:shadow-accent-900/50'
                : 'border-2 border-transparent bg-surface-light shadow-sm shadow-line-light dark:bg-surface-dark dark:shadow-screen-dark'
            }`}
            style={{
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isSearchFocused ? 0.2 : 0.1,
              shadowRadius: isSearchFocused ? 8 : 4,
              elevation: isSearchFocused ? 4 : 2,
            }}>
            <Ionicons name="search" size={20} color={colors.muted} importantForAccessibility="no" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
              placeholder={t('settings.searchLanguage')}
              accessibilityLabel={t('common.search')}
              placeholderTextColor={colors.muted}
              className="ms-2 flex-1 py-2 text-base text-ink-light dark:text-ink-dark"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)}>
                <TouchableOpacity
                  onPress={clearSearch}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.clear')}
                  className="h-8 w-8 items-center justify-center rounded-full bg-fill-light dark:bg-fill-dark"
                  activeOpacity={0.7}>
                  <Ionicons
                    name="close"
                    size={18}
                    color={colors.secondary}
                    importantForAccessibility="no"
                  />
                </TouchableOpacity>
              </Animated.View>
            )}
          </Animated.View>
        </View>

        <ModalBottomSheetFlatList
          data={filteredLanguages}
          renderItem={renderItem}
          keyExtractor={(item) => item.code}
          contentContainerStyle={{ paddingBottom: 20, marginTop: 10 }}
          initialNumToRender={15}
          maxToRenderPerBatch={20}
          windowSize={21}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
          removeClippedSubviews
        />
      </SafeAreaView>
    </ModalBottomSheet>
  )
}
