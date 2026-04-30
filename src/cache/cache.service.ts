import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../providers/redis.provider';
import { env } from '../config/env.config';

@Injectable()
export class CacheService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    if (value === null) {
      if (env.CACHE_DEBUG) console.log(`[CACHE MISS] ${key}`);
      return null;
    }
    if (env.CACHE_DEBUG) console.log(`[CACHE HIT] ${key}`);
    return JSON.parse(value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    if (env.CACHE_DEBUG) console.log(`[CACHE SET] ${key} TTL=${ttlSeconds}s`);
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
    if (env.CACHE_DEBUG) console.log(`[CACHE DEL] ${key}`);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result === 1;
  }
}
