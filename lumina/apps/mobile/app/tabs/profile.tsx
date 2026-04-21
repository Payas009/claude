import React from 'react'
import { StyleSheet, View, Text, Pressable } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { colors, spacing, typography, radius } from '@lumina/ui'
import { api } from '../../lib/api'
import { useAuthStore } from '../../stores/auth'

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const clearAuth = useAuthStore((s) => s.clearAuth)

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => api.getMe(),
  })

  const u = user as any

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.streakCard}>
        <Ionicons name="flame" size={32} color={colors.accentWarm} />
        <Text style={styles.streakCount}>{u?.streakCount ?? 0}</Text>
        <Text style={styles.streakLabel}>day streak</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{u?.totalInsightsViewed ?? 0}</Text>
          <Text style={styles.statLabel}>Insights read</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{u?.totalSaves ?? 0}</Text>
          <Text style={styles.statLabel}>Saved</Text>
        </View>
      </View>

      <Pressable style={styles.logoutButton} onPress={clearAuth}>
        <Ionicons name="log-out-outline" size={18} color={colors.error} />
        <Text style={styles.logoutText}>Sign out</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgBase },
  header: {
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  title: { ...typography.headlineMd },
  streakCard: {
    margin: spacing.screen,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  streakCount: { ...typography.headlineXl, color: colors.accentWarm },
  streakLabel: { ...typography.bodyMd },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.screen,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  statItem: { flex: 1, alignItems: 'center', padding: spacing.xl },
  statValue: { ...typography.headlineLg },
  statLabel: { ...typography.bodyMd, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: colors.borderSubtle },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.screen,
    marginTop: 'auto',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.error + '40',
  },
  logoutText: { ...typography.bodyMd, color: colors.error },
})
