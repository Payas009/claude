import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './modules/auth/auth.module'
import { FeedModule } from './modules/feed/feed.module'
import { ContentModule } from './modules/content/content.module'
import { UserModule } from './modules/user/user.module'
import { CategoriesModule } from './modules/categories/categories.module'
import { SavesModule } from './modules/saves/saves.module'
import { AnalyticsModule } from './modules/analytics/analytics.module'
import { PrismaModule } from './shared/prisma/prisma.module'
import { RedisModule } from './shared/redis/redis.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    AuthModule,
    FeedModule,
    ContentModule,
    UserModule,
    CategoriesModule,
    SavesModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
