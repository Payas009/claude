import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })
    const [saveCount, impressionCount] = await Promise.all([
      this.prisma.save.count({ where: { userId } }),
      this.prisma.feedImpression.count({ where: { userId } }),
    ])
    return { ...user, totalSaves: saveCount, totalInsightsViewed: impressionCount }
  }

  async getLibrary(userId: string, cursor?: string) {
    const saves = await this.prisma.save.findMany({
      where: { userId },
      orderBy: { savedAt: 'desc' },
      take: 20,
      ...(cursor ? { skip: 1, cursor: { userId_contentId: { userId, contentId: cursor } } } : {}),
      include: { content: { include: { category: true } } },
    })
    return {
      data: saves.map((s) => ({ ...s.content, savedAt: s.savedAt, isSaved: true })),
      meta: { cursor: saves[saves.length - 1]?.contentId ?? null, hasMore: saves.length === 20 },
    }
  }

  async completeOnboarding(userId: string, categorySlugs: string[]) {
    const categories = await this.prisma.category.findMany({
      where: { slug: { in: categorySlugs } },
    })

    await this.prisma.$transaction([
      this.prisma.userInterest.createMany({
        data: categories.map((c) => ({
          userId,
          categoryId: c.id,
          declared: true,
          affinityScore: 0.7,
        })),
        skipDuplicates: true,
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { onboardingComplete: true },
      }),
    ])
  }

  async updateStreak(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })
    const today = new Date().toISOString().split('T')[0]

    if (user.streakLastDate === today) return // already updated today

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const newStreak = user.streakLastDate === yesterday ? user.streakCount + 1 : 1

    await this.prisma.user.update({
      where: { id: userId },
      data: { streakCount: newStreak, streakLastDate: today },
    })
  }
}
