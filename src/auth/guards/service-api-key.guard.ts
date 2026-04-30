import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { env } from '../../config/env.config';

@Injectable()
export class ServiceApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const serviceApiKey = request.headers['x-service-api-key'] || request.headers['service_api_key'];

    if (!serviceApiKey) {
      throw new UnauthorizedException('Missing x-service-api-key header');
    }

    if (serviceApiKey !== env.SERVICE_API_KEY) {
      throw new UnauthorizedException('Invalid Service API Key');
    }

    return true;
  }
}
