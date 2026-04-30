import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { env } from '../../config/env.config';
import { CacheService } from '../../cache/cache.service';

export interface JwtPayload {
  sub: string;
  email: string;
  type: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly cacheService: CacheService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: env.JWT_SECRET,
    });
  }

  async validate(payload: JwtPayload) {
    const cacheKey = `admin-user:${payload.sub}`;

    // Check Redis cache first
    const cached = await this.cacheService.get<any>(cacheKey);
    if (cached) {
      if (!cached.isActive) {
        throw new UnauthorizedException('User account is deactivated');
      }
      return { id: cached.id, email: cached.email, type: cached.type };
    }

    // If not cached, trust the JWT payload (user will be re-cached on next relevant operation)
    return { id: payload.sub, email: payload.email, type: payload.type };
  }
}
