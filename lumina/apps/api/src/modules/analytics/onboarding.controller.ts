import { Body, Controller, HttpCode, Post, Request, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { z } from 'zod'
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard'
import { OnboardingService } from './onboarding.service'

const InterestsSchema = z.object({
  categorySlugs: z.array(z.string()).min(3).max(10),
})

@ApiTags('onboarding')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboarding: OnboardingService) {}

  @Post('interests')
  @HttpCode(204)
  setInterests(@Request() req: any, @Body() body: unknown) {
    const { categorySlugs } = InterestsSchema.parse(body)
    return this.onboarding.setInterests(req.user.id, categorySlugs)
  }
}
