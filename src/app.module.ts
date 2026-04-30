import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { CacheModule } from './cache/cache.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './modules/admin/admin.module';
import { DomainModule } from './modules/domain/domain.module';
import { ServiceDatabaseModule } from './providers/service-database.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CacheModule,
    AuthModule,
    AdminModule,
    DomainModule,
    ServiceDatabaseModule,
  ],
})
export class AppModule {}
