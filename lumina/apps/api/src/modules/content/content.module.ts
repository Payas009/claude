import { Module } from '@nestjs/common'
import { ContentController } from './content.controller'
import { ContentService } from './content.service'
import { AiExplorerService } from './ai-explorer.service'

@Module({
  controllers: [ContentController],
  providers: [ContentService, AiExplorerService],
})
export class ContentModule {}
