import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'
import { FeedCandidateService } from './feed-candidate.service'
import { FeedRankingService } from './feed-ranking.service'
import type { FeedCard } from '@lumina/types'
import { v4 as uuidv4 } from 'uuid'

const PAGE_SIZE = 20

@Injectable()
export class FeedService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly candidates: FeedCandidateService,
    private readonly ranking: FeedRankingService
  ) {}

  async getFeed(userId: string, categorySlug?: string) {
    const [rawCandidates, userInterests, saves] = await Promise.all([
      this.candidates.getCandidates(userId, categorySlug),
      this.prisma.userInterest.findMany({ where: { userId } }),
      this.prisma.save.findMany({
        where: { userId },
        select: { contentId: true },
      }),
    ])

    const categorySeen = new Map<number, number>()
    const ranked = this.ranking.scoreAndRank(rawCandidates, userInterests, categorySeen)
    const page = this.ranking.applyDiversification(ranked, PAGE_SIZE)

    const savedSet = new Set(saves.map((s) => s.contentId))

    const cards: FeedCard[] = page.map((item) =>
      this.toFeedCard(item, savedSet.has(item.id))
    )

    // Mark these as seen asynchronously
    this.candidates.markSeen(userId, page.map((i) => i.id)).catch(() => {})

    return {
      data: cards,
      meta: { cursor: null, hasMore: rawCandidates.length > PAGE_SIZE },
    }
  }

  async getDailyBrief(userId: string): Promise<FeedCard | null> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const brief = await this.prisma.contentItem.findFirst({
      where: {
        cardType: 'daily_brief',
        publishedAt: { gte: today },
        publishState: 'published',
      },
      orderBy: { publishedAt: 'desc' },
    })

    if (!brief) return null

    const save = await this.prisma.save.findUnique({
      where: { userId_contentId: { userId, contentId: brief.id } },
    })

    return this.toFeedCard(brief, !!save)
  }

  async recordFeedback(
    userId: string,
    events: Array<{
      impressionToken: string
      contentId: string
      dwellMs: number
      maxLayer: number
      action: string | null
      sessionId: string
      timestamp: number
    }>
  ) {
    await this.prisma.feedImpression.createMany({
      data: events.map((e) => ({
        userId,
        contentId: e.contentId,
        sessionId: e.sessionId,
        dwellMs: e.dwellMs,
        maxLayer: e.maxLayer,
        action: e.action,
        impressedAt: new Date(e.timestamp),
      })),
      skipDuplicates: true,
    })

    // Update affinity scores based on engagement
    const positiveEvents = events.filter(
      (e) => e.action === 'save' || e.action === 'share' || e.maxLayer >= 3
    )

    if (positiveEvents.length > 0) {
      await this.updateAffinities(userId, positiveEvents.map((e) => e.contentId))
    }
  }

  private async updateAffinities(userId: string, contentIds: string[]) {
    const contents = await this.prisma.contentItem.findMany({
      where: { id: { in: contentIds } },
      select: { categoryId: true },
    })

    const categoryBoosts = new Map<number, number>()
    for (const c of contents) {
      categoryBoosts.set(c.categoryId, (categoryBoosts.get(c.categoryId) ?? 0) + 0.05)
    }

    for (const [categoryId, boost] of categoryBoosts) {
      await this.prisma.userInterest.upsert({
        where: { userId_categoryId: { userId, categoryId } },
        update: {
          affinityScore: { increment: boost },
        },
        create: { userId, categoryId, affinityScore: 0.3 + boost },
      })
    }
  }

  private toFeedCard(item: any, isSaved: boolean): FeedCard {
    const layers = (item.layers as any[]) ?? []
    const sources = (item.sources as any[]) ?? []
    const gradient = (item.gradientConfig as any) ?? {}
    const layer2 = layers.find((l: any) => l.layer === 2)

    return {
      id: item.id,
      cardType: item.cardType,
      categorySlug: item.categorySlug ?? '',
      categoryLabel: item.categoryLabel ?? '',
      title: item.title,
      summary: item.summary,
      keyPhrase: layer2?.content?.keyPhrase ?? '',
      layers,
      trustLabel: item.trustLabel ?? 'analysis',
      trustScore: item.trustScore ?? 0.7,
      visualConfig: {
        gradientStart: gradient.start ?? '#1A1A3A',
        gradientEnd: gradient.end ?? '#0A0A1E',
        gradientAngle: gradient.angle ?? 135,
        iconName: gradient.iconName ?? 'brain',
      },
      sources,
      isSaved,
      publishedAt: item.publishedAt?.toISOString() ?? new Date().toISOString(),
      impressionToken: uuidv4(),
    }
  }
}
