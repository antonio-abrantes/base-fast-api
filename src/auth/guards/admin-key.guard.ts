import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { sha256 } from '../../common/utils/crypto.util';
import { CacheService } from '../../cache/cache.service';
import { env } from '../../config/env.config';

@Injectable()
export class AdminKeyGuard implements CanActivate {
  constructor(private readonly cacheService: CacheService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const adminKey = request.headers['x-admin-key'];

    if (!adminKey) {
      throw new UnauthorizedException('X-Admin-Key header is required');
    }

    const keyHash = sha256(adminKey);
    const cacheKey = `admin-key:hash:${keyHash}`;

    // Check cache first
    const cached = await this.cacheService.get<{ valid: boolean }>(cacheKey);
    if (cached) {
      if (cached.valid) {
        request.user = { type: 'admin-key' };
        return true;
      }
      throw new UnauthorizedException('Invalid admin key');
    }

    // Validate against env hash
    const isValid = keyHash === env.ADMIN_KEY_HASH;

    if (isValid) {
      await this.cacheService.set(cacheKey, { valid: true }, 60);
      request.user = { type: 'admin-key' };
      return true;
    }

    throw new UnauthorizedException('Invalid admin key');
  }
}
