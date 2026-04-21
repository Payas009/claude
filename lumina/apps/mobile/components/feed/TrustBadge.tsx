import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { TrustLabel } from '@lumina/types'
import { colors, typography } from '@lumina/ui'

const TRUST_CONFIG: Record<TrustLabel, { dot: string; label: string }> = {
  fact:        { dot: colors.trustFact,        label: 'FACT' },
  analysis:    { dot: colors.trustAnalysis,    label: 'ANALYSIS' },
  perspective: { dot: colors.trustPerspective, label: 'PERSPECTIVE' },
  debate:      { dot: colors.trustDebate,      label: 'DEBATE' },
  uncertain:   { dot: colors.trustUncertain,   label: 'UNCERTAIN' },
}

interface Props {
  label: TrustLabel
}

export function TrustBadge({ label }: Props) {
  const config = TRUST_CONFIG[label] ?? TRUST_CONFIG.analysis
  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: config.dot }]} />
      <Text style={styles.label}>{config.label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { ...typography.caption, letterSpacing: 0.6, fontWeight: '500' as const },
})
