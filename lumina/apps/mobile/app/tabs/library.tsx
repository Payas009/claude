import React from 'react'
import { StyleSheet, View, Text, FlatList } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, spacing, typography } from '@lumina/ui'
import { api } from '../../lib/api'
import { FeedCard as FeedCardComponent } from '../../components/feed/FeedCard'
import { CardSkeleton } from '../../components/feed/CardSkeleton'

export default function LibraryScreen() {
  const insets = useSafeAreaInsets()
  const { data, isLoading } = useQuery({
    queryKey: ['library'],
    queryFn: () => api.getLibrary(),
  })

  const cards = (data as any)?.data ?? []

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Library</Text>
        <Text style={styles.subtitle}>{cards.length} saved insights</Text>
      </View>

      {isLoading ? (
        <View>
          {[1, 2].map((i) => <CardSkeleton key={i} />)}
        </View>
      ) : cards.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.emptyBody}>Long-press any card in your feed to save it here.</Text>
        </View>
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(item: any) => item.id}
          renderItem={({ item }: any) => (
            <FeedCardComponent
              card={{ ...item, isSaved: true }}
              onPress={() => router.push(`/content/${item.id}`)}
              onSave={() => {}}
              onSkip={() => {}}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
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
  subtitle: { ...typography.bodyMd, marginTop: 2 },
  listContent: { paddingBottom: spacing.xxxl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.section },
  emptyTitle: { ...typography.headlineMd, marginBottom: spacing.sm },
  emptyBody: { ...typography.bodyMd, textAlign: 'center' },
})
