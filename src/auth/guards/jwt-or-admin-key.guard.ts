import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtGuard } from './jwt.guard';
import { AdminKeyGuard } from './admin-key.guard';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';

@Injectable()
export class JwtOrAdminKeyGuard implements CanActivate {
  constructor(
    private readonly jwtGuard: JwtGuard,
    private readonly adminKeyGuard: AdminKeyGuard,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is marked as @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const hasAdminKey = request.headers['x-admin-key'];

    if (hasAdminKey) {
      return this.adminKeyGuard.canActivate(context);
    }

    return this.jwtGuard.canActivate(context) as Promise<boolean>;
  }
}
