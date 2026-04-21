import { Body, Controller, Delete, HttpCode, Param, Post, Request, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { z } from 'zod'
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard'
import { SavesService } from './saves.service'

const SaveSchema = z.object({ contentId: z.string().uuid() })
const ShareSchema = z.object({
  contentId: z.string().uuid(),
  platform: z.enum(['instagram', 'twitter', 'whatsapp', 'imessage', 'linkedin', 'other']),
})

@ApiTags('saves')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class SavesController {
  constructor(private readonly savesService: SavesService) {}

  @Post('saves')
  @HttpCode(204)
  save(@Request() req: any, @Body() body: unknown) {
    const { contentId } = SaveSchema.parse(body)
    return this.savesService.save(req.user.id, contentId)
  }

  @Delete('saves/:contentId')
  @HttpCode(204)
  unsave(@Request() req: any, @Param('contentId') contentId: string) {
    return this.savesService.unsave(req.user.id, contentId)
  }

  @Post('shares')
  @HttpCode(204)
  share(@Request() req: any, @Body() body: unknown) {
    const { contentId, platform } = ShareSchema.parse(body)
    return this.savesService.logShare(req.user.id, contentId, platform)
  }
}
