import { Platform } from 'react-native'

const fontFamily = {
  display: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
}

export const typography = {
  headlineXl: {
    fontFamily: fontFamily.display,
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    lineHeight: 34,
    color: '#F0F0F8',
  },
  headlineLg: {
    fontFamily: fontFamily.display,
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
    lineHeight: 28,
    color: '#F0F0F8',
  },
  headlineMd: {
    fontFamily: fontFamily.body,
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: '#F0F0F8',
  },
  bodyLg: {
    fontFamily: fontFamily.body,
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 26,
    color: '#F0F0F8',
  },
  bodyMd: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: '#9090A8',
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '500' as const,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    color: '#9090A8',
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 16,
    color: '#5A5A72',
  },
}
