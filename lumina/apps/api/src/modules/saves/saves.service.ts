import { Injectable, ConflictException } from '@nestjs/common'
import { PrismaService } from '../../shared/prisma/prisma.service'

@Injectable()
export class SavesService {
  constructor(private readonly prisma: PrismaService) {}

  async save(userId: string, contentId: string) {
    await this.prisma.save.upsert({
      where: { userId_contentId: { userId, contentId } },
      create: { userId, contentId },
      update: {},
    })
  }

  async unsave(userId: string, contentId: string) {
    await this.prisma.save.deleteMany({ where: { userId, contentId } })
  }

  async logShare(userId: string, contentId: string, platform: string) {
    await this.prisma.share.create({ data: { userId, contentId, platform } })
  }
}
