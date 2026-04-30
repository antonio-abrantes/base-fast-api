import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { env } from '../config/env.config';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly cacheService: CacheService,
  ) {}

  async validateAdminUser(email: string, password: string) {
    // Try cache first
    const cacheKey = `admin-user:email:${email}`;
    let user = await this.cacheService.get<any>(cacheKey);

    if (!user) {
      // Cache miss — query Postgres
      user = await this.prisma.adminUser.findUnique({ where: { email } });
      if (user) {
        // Cache by email for login lookup
        await this.cacheService.set(cacheKey, user, 300);
      }
    }

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateAdminUser(email, password);

    const payload = { sub: user.id, email: user.email, type: user.type };
    const accessToken = this.jwtService.sign(payload);

    // Cache user by ID
    await this.cacheService.set(`admin-user:${user.id}`, {
      id: user.id,
      name: user.name,
      email: user.email,
      type: user.type,
      isActive: user.isActive,
    }, 300);

    return {
      accessToken,
      expiresIn: env.ADMIN_JWT_EXPIRY,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        type: user.type,
      },
    };
  }

  async masterLogin() {
    const payload = { sub: 'master', email: 'master@system', type: 'superadmin' };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      expiresIn: env.ADMIN_JWT_EXPIRY,
      user: {
        id: 'master',
        name: 'Master System Admin',
        email: 'master@system',
        type: 'superadmin',
      },
    };
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }
}
