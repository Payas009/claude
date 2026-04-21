import { Module } from '@nestjs/common'
import { FeedController } from './feed.controller'
import { FeedService } from './feed.service'
import { FeedRankingService } from './feed-ranking.service'
import { FeedCandidateService } from './feed-candidate.service'

@Module({
  controllers: [FeedController],
  providers: [FeedService, FeedRankingService, FeedCandidateService],
})
export class FeedModule {}
