import palette from './palette'

type Scheme = 'light' | 'dark'

const neutralsOf = (scheme: Scheme) =>
  Object.fromEntries(
    Object.entries(palette.neutral).map(([role, pair]) => [role, pair[scheme]])
  ) as {
    [Role in keyof typeof palette.neutral]: string
  }

const tintColorLight = palette.accent[700]
const tintColorDark = palette.accent[400]

export default {
  light: {
    ...neutralsOf('light'),
    primary: tintColorLight,
    primaryMuted: `${tintColorLight}20`,
  },
  dark: {
    ...neutralsOf('dark'),
    primary: tintColorDark,
    primaryMuted: `${tintColorDark}18`,
  },
}

const SHADOWS = {
  light: {
    small: {
      shadowColor: '#00000026',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 1,
      shadowRadius: 3,
    },
    medium: {
      shadowColor: '#00000040',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 8,
    },
    large: {
      shadowColor: '#00000059',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 1,
      shadowRadius: 16,
    },
  },
  dark: {
    small: {
      shadowColor: '#ffffff0d',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 1,
      shadowRadius: 3,
    },
    medium: {
      shadowColor: '#ffffff1a',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 8,
    },
    large: {
      shadowColor: '#ffffff4d',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 1,
      shadowRadius: 20,
    },
  },
} as const

export const shadows = (isDark: boolean) => (isDark ? SHADOWS.dark : SHADOWS.light)
