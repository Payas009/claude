import React, { useCallback } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, typography, radius } from '@lumina/ui'
import type { FeedCard as FeedCardType } from '@lumina/types'
import { TrustBadge } from './TrustBadge'

interface Props {
  card: FeedCardType
  onPress: () => void
  onSave: (id: string) => void
  onSkip: (id: string) => void
}

export function FeedCard({ card, onPress, onSave, onSkip }: Props) {
  const scale = useSharedValue(1)
  const saveScale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.98, { mass: 0.3 })
  }, [scale])

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { mass: 0.3 })
  }, [scale])

  const handleSave = useCallback(
    (e: any) => {
      e.stopPropagation()
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      saveScale.value = withSpring(1.3, { mass: 0.2 }, () => {
        saveScale.value = withSpring(1, { mass: 0.2 })
      })
      onSave(card.id)
    },
    [card.id, onSave, saveScale]
  )

  const saveIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: saveScale.value }],
  }))

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}
      >
        <LinearGradient
          colors={[card.visualConfig.gradientStart, card.visualConfig.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryLabel}>{card.categoryLabel}</Text>
            </View>
            <TrustBadge label={card.trustLabel} />
          </View>

          {/* Visual zone */}
          <View style={styles.iconZone}>
            <View style={styles.iconBg}>
              <Ionicons
                name={card.visualConfig.iconName as any}
                size={48}
                color="rgba(255,255,255,0.15)"
              />
            </View>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={2}>
              {card.title}
            </Text>
            <Text style={styles.summary} numberOfLines={3}>
              {card.summary.replace(card.keyPhrase, '')}
              {card.keyPhrase ? (
                <Text style={styles.keyPhrase}>{card.keyPhrase}</Text>
              ) : null}
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Animated.View style={saveIconStyle}>
              <Pressable onPress={handleSave} style={styles.actionButton} hitSlop={8}>
                <Ionicons
                  name={card.isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={card.isSaved ? colors.accentPrimary : colors.textSecondary}
                />
              </Pressable>
            </Animated.View>

            <Pressable style={styles.exploreButton} onPress={onPress}>
              <Text style={styles.exploreText}>Read more</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.accentPrimary} />
            </Pressable>
          </View>

          {/* Layer depth indicator */}
          <View style={styles.layerDots}>
            {[1, 2, 3, 4, 5].map((l) => (
              <View key={l} style={[styles.dot, l <= 2 && styles.dotActive]} />
            ))}
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.screen,
    marginVertical: spacing.sm,
    borderRadius: radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  pressable: { flex: 1 },
  gradient: {
    padding: spacing.xl,
    minHeight: 340,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  categoryLabel: {
    ...typography.label,
    color: 'rgba(255,255,255,0.7)',
  },
  iconZone: {
    alignItems: 'flex-end',
    marginVertical: spacing.md,
  },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, justifyContent: 'flex-end', gap: spacing.sm },
  title: {
    ...typography.headlineLg,
    color: colors.textPrimary,
  },
  summary: {
    ...typography.bodyMd,
    color: 'rgba(240,240,248,0.75)',
    lineHeight: 22,
  },
  keyPhrase: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  exploreText: {
    ...typography.bodyMd,
    color: colors.accentPrimary,
    fontWeight: '600',
  },
  layerDots: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: { backgroundColor: 'rgba(255,255,255,0.6)' },
})
