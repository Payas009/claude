import { Body, Controller, Get, Post, Query, Request, UseGuards, HttpCode } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { z } from 'zod'
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard'
import { FeedService } from './feed.service'

const FeedbackSchema = z.object({
  events: z.array(
    z.object({
      impressionToken: z.string(),
      contentId: z.string().uuid(),
      dwellMs: z.number().int().min(0),
      maxLayer: z.number().int().min(1).max(5),
      action: z.enum(['save', 'share', 'skip', 'explore']).nullable(),
      sessionId: z.string(),
      timestamp: z.number(),
    })
  ),
})

@ApiTags('feed')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  getFeed(@Request() req: any, @Query('category') category?: string) {
    return this.feedService.getFeed(req.user.id, category)
  }

  @Get('daily-brief')
  getDailyBrief(@Request() req: any) {
    return this.feedService.getDailyBrief(req.user.id)
  }

  @Post('feedback')
  @HttpCode(204)
  async recordFeedback(@Request() req: any, @Body() body: unknown) {
    const { events } = FeedbackSchema.parse(body)
    await this.feedService.recordFeedback(req.user.id, events)
  }
}
