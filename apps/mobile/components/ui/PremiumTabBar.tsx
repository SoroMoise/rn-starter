import { AnimatedPressable } from '@/components/ui/AnimatedPressable'
import { useThemeColor } from '@/components/Themed'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useThemedColor } from '@hooks/useThemedColor'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { BlurView } from 'expo-blur'
import { triggerLight } from '@utils/haptics'
import { ComponentProps, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { UI_CONFIG } from '@/constants/config'

import { ThemedText } from '@/components/ui/ThemedText'
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const SPRING_CONFIG = {
  damping: 18,
  stiffness: 200,
  mass: 0.8,
}

type IconName = ComponentProps<typeof Ionicons>['name']

const TAB_CONFIG: Record<string, { focused: IconName; unfocused: IconName; labelKey: string }> = {
  index: {
    focused: 'home',
    unfocused: 'home-outline',
    labelKey: 'tabs.home',
  },
  settings: {
    focused: 'settings',
    unfocused: 'settings-outline',
    labelKey: 'tabs.settings',
  },
}

function TabItem({
  routeName,
  isFocused,
  onPress,
  onLongPress,
  colors,
}: {
  routeName: string
  isFocused: boolean
  onPress: () => void
  onLongPress: () => void
  colors: ReturnType<typeof useThemeColor>
}) {
  const { t } = useTranslation()
  const scale = useSharedValue(1)
  const config = TAB_CONFIG[routeName]

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.9, { damping: 20, stiffness: 300 })
  }, [scale])

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, SPRING_CONFIG)
  }, [scale])

  const handlePress = useCallback(() => {
    triggerLight()
    onPress()
  }, [onPress])

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  if (!config) return null

  const iconName = isFocused ? config.focused : config.unfocused
  const iconColor = isFocused ? colors.tabIconFocused : colors.tabIcon

  return (
    <AnimatedPressable
      className="flex-1 items-center justify-center gap-1 rounded-2xl py-2"
      style={containerStyle}
      onPress={handlePress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}>
      {isFocused && (
        <Animated.View
          entering={FadeIn.duration(250)}
          className="absolute inset-0 rounded-[1.25rem]"
          style={{ backgroundColor: colors.primaryMuted }}
        />
      )}

      <Ionicons name={iconName} size={22} color={iconColor} importantForAccessibility="no" />

      <ThemedText
        variant="caption"
        color={isFocused ? 'primary' : 'muted'}
        weight={isFocused ? 'semibold' : 'medium'}
        className="tracking-[0.0125rem]"
        style={{ lineHeight: TAB_LABEL_LINE_HEIGHT }}
        numberOfLines={1}>
        {t(config.labelKey)}
      </ThemedText>
    </AnimatedPressable>
  )
}

function TabBarContent({
  state,
  navigation,
  colors,
}: {
  state: BottomTabBarProps['state']
  navigation: BottomTabBarProps['navigation']
  colors: ReturnType<typeof useThemeColor>
}) {
  return (
    <View accessibilityRole="tablist" className="flex-row p-1">
      {state.routes.map((route, index) => {
        const isFocused = state.index === index

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          })

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params)
          }
        }

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          })
        }

        return (
          <TabItem
            key={route.key}
            routeName={route.name}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
            colors={colors}
          />
        )
      })}
    </View>
  )
}

export function PremiumTabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useThemeColor()
  const isDark = useThemedColor()
  const insets = useSafeAreaInsets()

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center px-2.5"
      style={{ paddingBottom: tabBarBottomOffset(insets.bottom) }}>
      <View
        className="w-full rounded-3xl"
        style={[styles.floating, { shadowOpacity: isDark ? 0.24 : 0.06 }]}>
        <View className="overflow-hidden rounded-3xl">
          <BlurView
            intensity={85}
            blurReductionFactor={30}
            tint={isDark ? 'dark' : 'light'}
            experimentalBlurMethod="dimezisBlurView">
            <TabBarContent state={state} navigation={navigation} colors={colors} />
          </BlurView>
          {/* Android clips the blur to the radius without anti-aliasing and paints it over its parent's border: the outline goes on top, or the curves show stray light pixels. */}
          <View
            pointerEvents="none"
            className="absolute inset-0 rounded-3xl"
            style={[styles.outline, { borderColor: colors.tabBarBorder }]}
          />
        </View>
      </View>
    </View>
  )
}

const TAB_BAR_HEIGHT = 66
const TAB_LABEL_LINE_HEIGHT = 17
const FLOATING_GAP = 4

const tabBarBottomOffset = (bottomInset: number) => Math.max(bottomInset, 8) + FLOATING_GAP

export const tabBarClearance = ({
  fontScale,
  bottomInset,
}: {
  fontScale: number
  bottomInset: number
}) =>
  TAB_BAR_HEIGHT +
  Math.max(0, fontScale - 1) * TAB_LABEL_LINE_HEIGHT +
  tabBarBottomOffset(bottomInset)

const styles = StyleSheet.create({
  floating: {
    maxWidth: UI_CONFIG.MAX_CONTENT_WIDTH,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  outline: {
    borderWidth: StyleSheet.hairlineWidth,
  },
})
