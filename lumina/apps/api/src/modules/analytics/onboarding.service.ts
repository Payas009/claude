import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  async setInterests(userId: string, categorySlugs: string[]) {
    const categories = await this.prisma.category.findMany({
      where: { slug: { in: categorySlugs } },
    })

    await this.prisma.$transaction([
      this.prisma.userInterest.deleteMany({ where: { userId, declared: true } }),
      this.prisma.userInterest.createMany({
        data: categories.map((c) => ({
          userId,
          categoryId: c.id,
          declared: true,
          affinityScore: 0.7,
        })),
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { onboardingComplete: true },
      }),
    ])
  }
}
