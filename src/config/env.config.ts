import { config } from 'dotenv';
import { z } from 'zod';

// Load .env file BEFORE validation
config();

const envSchema = z.object({
  DATABASE_URL: z.string().trim().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().trim().min(1, 'REDIS_URL is required'),
  ADMIN_KEY_HASH: z.string().trim().min(64, 'ADMIN_KEY_HASH must be at least 64 hex chars (SHA-256)'),
  JWT_SECRET: z.string().trim().min(16, 'JWT_SECRET must be at least 16 characters'),
  ADMIN_JWT_EXPIRY: z.coerce.number().default(86400),
  ENCRYPTION_KEY: z.string().trim().length(64, 'ENCRYPTION_KEY must be exactly 64 hex chars (32 bytes)'),
  ADMIN_SECRET: z.string().trim().min(8).optional(),
  ADMIN_SECRET_ENABLED: z.coerce.boolean().default(false),
  
  // Service Envs
  SERVICE_API_KEY: z.string().trim().min(8, 'SERVICE_API_KEY is required for domain routes'),
  SERVICE_BASE_URL: z.string().trim().url('SERVICE_BASE_URL must be a valid URL'),
  SERVICE_GLOBAL_KEY: z.string().trim().min(1, 'SERVICE_GLOBAL_KEY is required'),
  SERVICE_DATABASE_HOST: z.string().trim().min(1, 'SERVICE_DATABASE_HOST is required'),
  SERVICE_DATABASE_PORT: z.coerce.number().default(5432),
  SERVICE_DATABASE_USERNAME: z.string().trim().min(1, 'SERVICE_DATABASE_USERNAME is required'),
  SERVICE_DATABASE_PASSWORD: z.string().trim().min(1, 'SERVICE_DATABASE_PASSWORD is required'),
  SERVICE_DATABASE_NAME: z.string().trim().min(1, 'SERVICE_DATABASE_NAME is required'),

  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  CACHE_DEBUG: z.coerce.boolean().default(false),
});

export type EnvConfig = z.infer<typeof envSchema>;

// Validate eagerly at import time — app won't boot if invalid
const result = envSchema.safeParse(process.env);

if (!result.success) {
  const formatted = result.error.issues
    .map((issue) => `  ❌ ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  console.error(`\n🚨 Environment validation failed:\n${formatted}\n`);
  process.exit(1);
}

export const env: EnvConfig = result.data;
