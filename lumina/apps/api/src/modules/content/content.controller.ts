import { Body, Controller, Get, Param, Post, Request, Res, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { z } from 'zod'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FastifyReply = any
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard'
import { ContentService } from './content.service'
import { AiExplorerService } from './ai-explorer.service'

const ExploreSchema = z.object({
  query: z.string().min(1).max(500),
  mode: z.enum(['teacher', 'analyst', 'skeptic', 'historian', 'psychologist', 'strategist', 'debate', 'coach']),
})

@ApiTags('content')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('content')
export class ContentController {
  constructor(
    private readonly contentService: ContentService,
    private readonly aiExplorer: AiExplorerService
  ) {}

  @Get(':id')
  getContent(@Param('id') id: string, @Request() req: any) {
    return this.contentService.getById(id, req.user.id)
  }

  @Get(':id/related')
  getRelated(@Param('id') id: string, @Request() req: any) {
    return this.contentService.getRelated(id, req.user.id)
  }

  @Post(':id/explore')
  async explore(
    @Param('id') id: string,
    @Body() body: unknown,
    @Res() res: FastifyReply
  ) {
    const { query, mode } = ExploreSchema.parse(body)

    res.raw.setHeader('Content-Type', 'text/event-stream')
    res.raw.setHeader('Cache-Control', 'no-cache')
    res.raw.setHeader('Connection', 'keep-alive')
    res.raw.flushHeaders?.()

    try {
      for await (const chunk of this.aiExplorer.explore(id, query, mode)) {
        res.raw.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)
      }
    } finally {
      res.raw.write('data: [DONE]\n\n')
      res.raw.end()
    }
  }
}
