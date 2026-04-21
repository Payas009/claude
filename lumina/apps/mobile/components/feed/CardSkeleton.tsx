import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated'
import { colors, spacing, radius } from '@lumina/ui'

function SkeletonBlock({ width, height, style }: { width: number | string; height: number; style?: any }) {
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true)
  }, [progress])

  const animStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.bgElevated, colors.borderSubtle]
    ),
  }))

  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius.sm }, animStyle, style]}
    />
  )
}

export function CardSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SkeletonBlock width={80} height={20} />
        <SkeletonBlock width={60} height={20} />
      </View>
      <View style={styles.iconZone}>
        <SkeletonBlock width={80} height={80} style={{ borderRadius: 40 }} />
      </View>
      <View style={styles.content}>
        <SkeletonBlock width="100%" height={24} />
        <SkeletonBlock width="80%" height={24} style={{ marginTop: 8 }} />
        <SkeletonBlock width="100%" height={16} style={{ marginTop: 16 }} />
        <SkeletonBlock width="90%" height={16} style={{ marginTop: 6 }} />
        <SkeletonBlock width="60%" height={16} style={{ marginTop: 6 }} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.screen,
    marginVertical: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.bgSurface,
    padding: spacing.xl,
    minHeight: 340,
    justifyContent: 'space-between',
  },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  iconZone: { alignItems: 'flex-end' },
  content: { flex: 1, justifyContent: 'flex-end', gap: 0 },
})
