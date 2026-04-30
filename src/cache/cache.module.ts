import { Global, Module } from '@nestjs/common';
import { CacheService } from './cache.service';
import { redisProvider } from '../providers/redis.provider';

@Global()
@Module({
  providers: [redisProvider, CacheService],
  exports: [CacheService],
})
export class CacheModule {}
