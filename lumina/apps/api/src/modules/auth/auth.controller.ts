import { Body, Controller, Delete, HttpCode, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { z } from 'zod'
import { AuthService } from './auth.service'

const RegisterSchema = z.object({
  email: z.string().email(),
  displayName: z.string().min(1).max(80).optional(),
})

const LoginSchema = z.object({
  email: z.string().email(),
})

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: unknown) {
    const { email, displayName } = RegisterSchema.parse(body)
    return this.authService.register(email, displayName)
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: unknown) {
    const { email } = LoginSchema.parse(body)
    return this.authService.login(email)
  }

  @Delete('session')
  @HttpCode(204)
  logout() {
    // JWT is stateless — client discards token
    return {}
  }
}
