import { Injectable } from '@nestjs/common'
import type { ContentItem, UserInterest } from '@prisma/client'

interface ScoredItem {
  item: ContentItem
  score: number
}

@Injectable()
export class FeedRankingService {
  scoreAndRank(
    candidates: ContentItem[],
    userInterests: UserInterest[],
    categorySlotCounts: Map<number, number>
  ): ContentItem[] {
    const affinityMap = new Map(userInterests.map((i) => [i.categoryId, i.affinityScore]))
    const now = Date.now()

    const scored: ScoredItem[] = candidates.map((item) => {
      const affinity = affinityMap.get(item.categoryId) ?? 0.3
      const freshness = this.freshnessScore(item.publishedAt, now)
      const quality = item.trustScore ?? 0.5
      const diversityPenalty = this.diversityPenalty(item.categoryId, categorySlotCounts)

      const score =
        affinity * 0.45 + freshness * 0.25 + quality * 0.20 + (1 - diversityPenalty) * 0.10

      return { item, score }
    })

    return scored
      .sort((a, b) => b.score - a.score)
      .map((s) => s.item)
  }

  applyDiversification(ranked: ContentItem[], pageSize: number): ContentItem[] {
    const result: ContentItem[] = []
    const categorySeen = new Map<number, number>()
    const remaining = [...ranked]

    while (result.length < pageSize && remaining.length > 0) {
      if (result.length === 4 || result.length === 10) {
        const leastSeen = this.findLeastSeenCategory(remaining, categorySeen)
        if (leastSeen) {
          result.push(leastSeen)
          categorySeen.set(leastSeen.categoryId, (categorySeen.get(leastSeen.categoryId) ?? 0) + 1)
          remaining.splice(remaining.indexOf(leastSeen), 1)
          continue
        }
      }

      const next = remaining.shift()!
      result.push(next)
      categorySeen.set(next.categoryId, (categorySeen.get(next.categoryId) ?? 0) + 1)
    }

    return result
  }

  private freshnessScore(publishedAt: Date | null, now: number): number {
    if (!publishedAt) return 0.3
    const ageHours = (now - publishedAt.getTime()) / (1000 * 60 * 60)
    // decay: 1.0 at 0h, 0.5 at 24h, 0.2 at 72h
    return Math.max(0.1, Math.exp(-ageHours / 48))
  }

  private diversityPenalty(categoryId: number, slotCounts: Map<number, number>): number {
    const count = slotCounts.get(categoryId) ?? 0
    if (count === 0) return 0
    if (count === 1) return 0.1
    if (count === 2) return 0.3
    return 0.6
  }

  private findLeastSeenCategory(
    items: ContentItem[],
    categorySeen: Map<number, number>
  ): ContentItem | null {
    let best: ContentItem | null = null
    let bestCount = Infinity
    for (const item of items) {
      const count = categorySeen.get(item.categoryId) ?? 0
      if (count < bestCount) {
        bestCount = count
        best = item
      }
    }
    return best
  }
}
