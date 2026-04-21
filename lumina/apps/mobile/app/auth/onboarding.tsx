import React, { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, typography, radius } from '@lumina/ui'
import { api } from '../../lib/api'

const INTEREST_TILES = [
  { slug: 'psychology', label: 'Psychology', icon: 'brain-outline', color: '#9B59B6' },
  { slug: 'health', label: 'Health & Fitness', icon: 'heart-outline', color: '#2ECC71' },
  { slug: 'money', label: 'Money & Life', icon: 'trending-up-outline', color: '#F39C12' },
  { slug: 'current-events', label: 'Current Events', icon: 'globe-outline', color: '#3498DB' },
  { slug: 'self-growth', label: 'Self-Growth', icon: 'arrow-up-circle-outline', color: '#E74C3C' },
  { slug: 'society', label: 'Society & Culture', icon: 'people-outline', color: '#1ABC9C' },
  { slug: 'science', label: 'Science & STEM', icon: 'flask-outline', color: '#16A085' },
] as const

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets()
  const [selected, setSelected] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const toggle = (slug: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const handleContinue = async () => {
    if (selected.length < 3) return
    setIsLoading(true)
    try {
      await api.setInterests(selected)
      router.replace('/tabs/')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.header}>
        <Text style={styles.title}>What do you want to understand better?</Text>
        <Text style={styles.subtitle}>Pick at least 3 topics. Your feed will be built around these.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {INTEREST_TILES.map((tile) => {
          const isActive = selected.includes(tile.slug)
          return (
            <Pressable
              key={tile.slug}
              style={[styles.tile, isActive && { borderColor: tile.color, backgroundColor: tile.color + '18' }]}
              onPress={() => toggle(tile.slug)}
            >
              <Ionicons
                name={tile.icon as any}
                size={28}
                color={isActive ? tile.color : colors.textSecondary}
              />
              <Text style={[styles.tileLabel, isActive && { color: tile.color }]}>{tile.label}</Text>
              {isActive && (
                <View style={[styles.checkmark, { backgroundColor: tile.color }]}>
                  <Ionicons name="checkmark" size={10} color="#fff" />
                </View>
              )}
            </Pressable>
          )
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.selectionCount}>{selected.length} selected</Text>
        <Pressable
          style={[styles.continueButton, (selected.length < 3 || isLoading) && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={selected.length < 3 || isLoading}
        >
          <Text style={styles.continueText}>{isLoading ? 'Setting up...' : 'Build my feed'}</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgBase },
  header: { paddingHorizontal: spacing.screen, paddingVertical: spacing.xl, gap: spacing.sm },
  title: { ...typography.headlineLg },
  subtitle: { ...typography.bodyMd },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: spacing.screen, gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  tile: {
    width: '47%',
    backgroundColor: colors.bgSurface,
    borderWidth: 1.5, borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    position: 'relative',
  },
  tileLabel: { ...typography.bodyMd, fontWeight: '500', color: colors.textPrimary },
  checkmark: {
    position: 'absolute', top: spacing.sm, right: spacing.sm,
    width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: spacing.screen, gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderSubtle,
    paddingTop: spacing.lg,
  },
  selectionCount: { ...typography.bodyMd, textAlign: 'center' },
  continueButton: {
    backgroundColor: colors.accentPrimary,
    borderRadius: radius.lg, paddingVertical: spacing.lg,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
  },
  buttonDisabled: { opacity: 0.4 },
  continueText: { ...typography.bodyLg, fontWeight: '700', color: '#fff' },
})
