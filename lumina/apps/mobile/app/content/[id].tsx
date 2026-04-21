import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, View, Pressable, TextInput } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, spacing, typography, radius } from '@lumina/ui'
import { api } from '../../lib/api'
import { TrustBadge } from '../../components/feed/TrustBadge'

const AI_MODES = [
  { key: 'teacher', label: 'Explain simply', icon: 'school-outline' },
  { key: 'skeptic', label: 'Challenge this', icon: 'warning-outline' },
  { key: 'analyst', label: 'Deeper analysis', icon: 'analytics-outline' },
  { key: 'debate', label: 'Counterargument', icon: 'git-compare-outline' },
  { key: 'coach', label: 'Actionable takeaway', icon: 'checkmark-circle-outline' },
] as const

export default function ContentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const [activeMode, setActiveMode] = useState<string | null>(null)
  const [aiQuery, setAiQuery] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)

  const { data: content } = useQuery({
    queryKey: ['content', id],
    queryFn: () => api.getContent(id),
    enabled: !!id,
  })

  const c = content as any
  if (!c) return null

  const deepDiveLayer = c.layers?.find((l: any) => l.layer === 4)
  const breakdownLayer = c.layers?.find((l: any) => l.layer === 3)

  const handleExplore = async (mode: string, query?: string) => {
    const q = query || AI_MODES.find((m) => m.key === mode)?.label || 'Tell me more'
    setActiveMode(mode)
    setAiResponse('')
    setIsStreaming(true)

    try {
      const apiUrl = (globalThis as any).__EXPO_PUBLIC_API_URL__ ?? 'http://localhost:3000'
      const res = await fetch(
        `${apiUrl}/content/${id}/explore`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, mode }),
        }
      )

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))
        for (const line of lines) {
          const data = line.slice(6)
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            setAiResponse((prev) => prev + (parsed.text ?? ''))
          } catch {}
        }
      }
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Nav */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-down" size={24} color={colors.textPrimary} />
        </Pressable>
        <TrustBadge label={c.trustLabel ?? 'analysis'} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <LinearGradient
          colors={[c.gradientConfig?.start ?? '#1A1A3A', c.gradientConfig?.end ?? '#0A0A1E']}
          style={styles.hero}
        >
          <Text style={styles.categoryLabel}>{c.category?.label}</Text>
          <Text style={styles.heroTitle}>{c.title}</Text>
          <Text style={styles.heroSummary}>{c.summary}</Text>
        </LinearGradient>

        {/* Breakdown slides */}
        {breakdownLayer?.content?.slides?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>The breakdown</Text>
            {breakdownLayer.content.slides.map((slide: any, i: number) => (
              <View key={i} style={styles.slide}>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideBody}>{slide.body}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Deep dive */}
        {deepDiveLayer?.content?.sections?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deep dive</Text>
            {deepDiveLayer.content.sections.map((sec: any, i: number) => (
              <View key={i} style={styles.deepDiveSection}>
                <Text style={styles.deepDiveHeading}>{sec.heading}</Text>
                <Text style={styles.deepDiveBody}>{sec.body}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Sources */}
        {c.sources?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sources</Text>
            {c.sources.map((s: any, i: number) => (
              <View key={i} style={styles.sourceItem}>
                <Ionicons name="document-text-outline" size={14} color={colors.textMuted} />
                <Text style={styles.sourceName}>{s.name}</Text>
                <View style={styles.sourceQuality}>
                  {[1,2,3,4,5].map((q) => (
                    <View
                      key={q}
                      style={[styles.qualityBar, q <= (s.qualityScore ?? 3) && styles.qualityBarFilled]}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* AI Explorer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explore further</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeScroll}>
            {AI_MODES.map((mode) => (
              <Pressable
                key={mode.key}
                style={[styles.modeChip, activeMode === mode.key && styles.modeChipActive]}
                onPress={() => handleExplore(mode.key)}
              >
                <Ionicons
                  name={mode.icon as any}
                  size={14}
                  color={activeMode === mode.key ? colors.bgBase : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.modeChipLabel,
                    activeMode === mode.key && styles.modeChipLabelActive,
                  ]}
                >
                  {mode.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {(aiResponse || isStreaming) && (
            <View style={styles.aiResponse}>
              <Text style={styles.aiResponseText}>
                {aiResponse}
                {isStreaming && <Text style={styles.cursor}>▋</Text>}
              </Text>
            </View>
          )}

          <View style={styles.askRow}>
            <TextInput
              style={styles.askInput}
              placeholder="Ask anything about this..."
              placeholderTextColor={colors.textMuted}
              value={aiQuery}
              onChangeText={setAiQuery}
              onSubmitEditing={() => {
                if (aiQuery.trim()) {
                  handleExplore('analyst', aiQuery)
                  setAiQuery('')
                }
              }}
              returnKeyType="send"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgBase },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { paddingBottom: 80 },
  hero: {
    margin: spacing.screen,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  categoryLabel: { ...typography.label, color: 'rgba(255,255,255,0.6)' },
  heroTitle: { ...typography.headlineXl },
  heroSummary: { ...typography.bodyLg, color: 'rgba(240,240,248,0.8)', marginTop: spacing.xs },
  section: { paddingHorizontal: spacing.screen, marginTop: spacing.xxl },
  sectionTitle: { ...typography.headlineMd, marginBottom: spacing.lg },
  slide: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  slideTitle: { ...typography.headlineMd, fontSize: 15, marginBottom: spacing.xs },
  slideBody: { ...typography.bodyMd },
  deepDiveSection: { marginBottom: spacing.lg },
  deepDiveHeading: { ...typography.headlineMd, fontSize: 16, marginBottom: spacing.sm },
  deepDiveBody: { ...typography.bodyLg, color: colors.textSecondary },
  sourceItem: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  sourceName: { ...typography.bodyMd, flex: 1 },
  sourceQuality: { flexDirection: 'row', gap: 2 },
  qualityBar: { width: 4, height: 12, borderRadius: 2, backgroundColor: colors.borderSubtle },
  qualityBarFilled: { backgroundColor: colors.accentPrimary },
  modeScroll: { marginBottom: spacing.lg },
  modeChip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: colors.bgSurface,
    borderWidth: 1, borderColor: colors.borderSubtle,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full, marginRight: spacing.sm,
  },
  modeChipActive: { backgroundColor: colors.accentPrimary, borderColor: colors.accentPrimary },
  modeChipLabel: { ...typography.label, textTransform: 'none', letterSpacing: 0, fontSize: 12 },
  modeChipLabelActive: { color: colors.bgBase },
  aiResponse: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.accentPrimary + '40',
  },
  aiResponseText: { ...typography.bodyLg, lineHeight: 26 },
  cursor: { color: colors.accentPrimary },
  askRow: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
  },
  askInput: { ...typography.bodyMd, color: colors.textPrimary, paddingVertical: spacing.md },
})
