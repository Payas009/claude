import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../../shared/prisma/prisma.service'
import { v4 as uuidv4 } from 'uuid'

export interface JwtPayload {
  sub: string
  email: string
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async register(email: string, displayName?: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) throw new UnauthorizedException('Email already registered')

    const user = await this.prisma.user.create({
      data: { email, displayName: displayName ?? null },
    })

    return this.issueTokens(user.id, user.email!)
  }

  async login(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) throw new UnauthorizedException('User not found')
    return this.issueTokens(user.id, user.email!)
  }

  private issueTokens(userId: string, email: string) {
    const payload: JwtPayload = { sub: userId, email }
    const accessToken = this.jwt.sign(payload, { expiresIn: '15m' })
    const refreshToken = this.jwt.sign(payload, { expiresIn: '30d' })
    return { accessToken, refreshToken, userId }
  }

  async validateUser(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) throw new UnauthorizedException()
    return user
  }
}
