import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  async getById(id: string, userId: string) {
    const [item, save] = await Promise.all([
      this.prisma.contentItem.findUnique({
        where: { id, publishState: 'published' },
        include: { category: true },
      }),
      this.prisma.save.findUnique({
        where: { userId_contentId: { userId, contentId: id } },
      }),
    ])

    if (!item) throw new NotFoundException('Content not found')

    return { ...item, isSaved: !!save }
  }

  async getRelated(id: string, userId: string, limit = 6) {
    const item = await this.prisma.contentItem.findUnique({
      where: { id },
      select: { categoryId: true },
    })
    if (!item) throw new NotFoundException()

    const saves = await this.prisma.save.findMany({
      where: { userId },
      select: { contentId: true },
    })
    const savedSet = new Set(saves.map((s) => s.contentId))

    const related = await this.prisma.contentItem.findMany({
      where: {
        categoryId: item.categoryId,
        id: { not: id },
        publishState: 'published',
      },
      orderBy: { trustScore: 'desc' },
      take: limit,
      include: { category: true },
    })

    return related.map((r) => ({ ...r, isSaved: savedSet.has(r.id) }))
  }
}
