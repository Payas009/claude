import { Controller, Delete, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard'
import { UserService } from './user.service'

@ApiTags('user')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getProfile(@Request() req: any) {
    return this.userService.getProfile(req.user.id)
  }

  @Get('me/library')
  getLibrary(@Request() req: any, @Query('cursor') cursor?: string) {
    return this.userService.getLibrary(req.user.id, cursor)
  }
}
