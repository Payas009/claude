import React, { useCallback, useRef } from 'react'
import { StyleSheet, View, Text, RefreshControl, ScrollView } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, spacing, typography } from '@lumina/ui'
import type { FeedCard } from '@lumina/types'
import { api } from '../../lib/api'
import { FeedCard as FeedCardComponent } from '../../components/feed/FeedCard'
import { CardSkeleton } from '../../components/feed/CardSkeleton'
import { useFeedbackBuffer } from '../../stores/feed'

export default function FeedScreen() {
  const insets = useSafeAreaInsets()
  const qc = useQueryClient()
  const buffer = useFeedbackBuffer()
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['feed'],
    queryFn: () => api.getFeed(),
  })

  const saveMutation = useMutation({
    mutationFn: (contentId: string) => api.save(contentId),
    onMutate: async (contentId) => {
      // Optimistic update
      await qc.cancelQueries({ queryKey: ['feed'] })
      qc.setQueryData(['feed'], (old: any) => ({
        ...old,
        data: old?.data?.map((c: FeedCard) =>
          c.id === contentId ? { ...c, isSaved: true } : c
        ),
      }))
    },
  })

  const unsaveMutation = useMutation({
    mutationFn: (contentId: string) => api.unsave(contentId),
    onMutate: async (contentId) => {
      await qc.cancelQueries({ queryKey: ['feed'] })
      qc.setQueryData(['feed'], (old: any) => ({
        ...old,
        data: old?.data?.map((c: FeedCard) =>
          c.id === contentId ? { ...c, isSaved: false } : c
        ),
      }))
    },
  })

  const handleSave = useCallback(
    (id: string) => {
      const card = data?.data?.find((c) => c.id === id)
      if (card?.isSaved) {
        unsaveMutation.mutate(id)
      } else {
        saveMutation.mutate(id)
      }
    },
    [data, saveMutation, unsaveMutation]
  )

  const handleCardPress = useCallback((card: FeedCard) => {
    router.push(`/content/${card.id}`)
  }, [])

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: any) => {
      const now = Date.now()
      viewableItems.forEach((item: any) => {
        if (!item.isViewable) return
        buffer.push({
          impressionToken: item.item.impressionToken,
          contentId: item.item.id,
          dwellMs: 0,
          maxLayer: 1,
          action: null,
          sessionId: buffer.sessionId,
          timestamp: now,
        })
      })

      // Debounced flush to API every 30s
      if (flushTimer.current) clearTimeout(flushTimer.current)
      flushTimer.current = setTimeout(async () => {
        const events = buffer.flush()
        if (events.length > 0) {
          api.sendFeedback({ events }).catch(() => {})
        }
      }, 30_000)
    },
    [buffer]
  )

  const cards = data?.data ?? []

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>lumina</Text>
      </View>

      {isLoading ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </ScrollView>
      ) : (
        <FlashList
          data={cards}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FeedCardComponent
              card={item}
              onPress={() => handleCardPress(item)}
              onSave={handleSave}
              onSkip={(id) => {}} // logged via feedback
            />
          )}
          estimatedItemSize={360}
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={handleViewableItemsChanged}
          viewabilityConfig={{ minimumViewTime: 500, itemVisiblePercentThreshold: 60 }}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.accentPrimary}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No insights yet — check back soon.</Text>
            </View>
          }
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
  logo: {
    ...typography.headlineMd,
    color: colors.accentPrimary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  listContent: { paddingBottom: spacing.xxxl },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { ...typography.bodyMd, color: colors.textMuted },
})
