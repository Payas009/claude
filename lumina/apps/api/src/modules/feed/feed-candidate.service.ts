import { Injectable, Inject } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'
import { REDIS_CLIENT } from '../../shared/redis/redis.module'
import type Redis from 'ioredis'
import type { ContentItem } from '@prisma/client'

const SEEN_KEY = (userId: string) => `feed:${userId}:seen`
const CANDIDATE_LIMIT = 100

@Injectable()
export class FeedCandidateService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async getCandidates(userId: string, categorySlug?: string): Promise<ContentItem[]> {
    const seenIds = await this.getSeenIds(userId)

    const where: Record<string, unknown> = {
      publishState: 'published',
      ...(seenIds.length > 0 ? { id: { notIn: seenIds } } : {}),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    }

    const [interestBased, trending, fresh] = await Promise.all([
      this.getInterestBasedCandidates(userId, where),
      this.getTrendingCandidates(where),
      this.getFreshCandidates(where),
    ])

    return this.dedup([...interestBased, ...trending, ...fresh])
  }

  private async getInterestBasedCandidates(
    userId: string,
    where: Record<string, unknown>
  ): Promise<ContentItem[]> {
    const interests = await this.prisma.userInterest.findMany({
      where: { userId },
      orderBy: { affinityScore: 'desc' },
      take: 5,
      include: { category: true },
    })

    if (interests.length === 0) {
      return this.prisma.contentItem.findMany({
        where: { ...where, publishState: 'published' },
        orderBy: { trustScore: 'desc' },
        take: 40,
      })
    }

    const categoryIds = interests.map((i) => i.categoryId)
    return this.prisma.contentItem.findMany({
      where: { ...where, categoryId: { in: categoryIds } },
      orderBy: [{ trustScore: 'desc' }, { publishedAt: 'desc' }],
      take: 40,
    })
  }

  private getTrendingCandidates(where: Record<string, unknown>): Promise<ContentItem[]> {
    // trending = high impression rate in last 24h
    // simplified: recently published high-trust content
    return this.prisma.contentItem.findMany({
      where: {
        ...where,
        publishedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      orderBy: { trustScore: 'desc' },
      take: 20,
    })
  }

  private getFreshCandidates(where: Record<string, unknown>): Promise<ContentItem[]> {
    return this.prisma.contentItem.findMany({
      where: { ...where, publishedAt: { gte: new Date(Date.now() - 72 * 60 * 60 * 1000) } },
      orderBy: { publishedAt: 'desc' },
      take: 20,
    })
  }

  private dedup(items: ContentItem[]): ContentItem[] {
    const seen = new Set<string>()
    return items.filter((item) => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }

  async markSeen(userId: string, contentIds: string[]) {
    if (contentIds.length === 0) return
    await this.redis.sadd(SEEN_KEY(userId), ...contentIds)
    await this.redis.expire(SEEN_KEY(userId), 30 * 24 * 60 * 60) // 30 days TTL
  }

  private async getSeenIds(userId: string): Promise<string[]> {
    return this.redis.smembers(SEEN_KEY(userId))
  }
}
