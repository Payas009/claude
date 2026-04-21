import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(userId: string) {
    const [categories, interests] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] }),
      this.prisma.userInterest.findMany({ where: { userId } }),
    ])

    const affinityMap = new Map(interests.map((i) => [i.categoryId, i.affinityScore]))

    return categories.map((c) => ({
      ...c,
      affinityScore: affinityMap.get(c.id) ?? null,
      isFollowed: affinityMap.has(c.id),
    }))
  }
}
