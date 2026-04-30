import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtGuard } from './guards/jwt.guard';
import { AdminKeyGuard } from './guards/admin-key.guard';
import { JwtOrAdminKeyGuard } from './guards/jwt-or-admin-key.guard';
import { env } from '../config/env.config';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: `${env.ADMIN_JWT_EXPIRY}s` },
    }),
  ],
  providers: [AuthService, JwtStrategy, JwtGuard, AdminKeyGuard, JwtOrAdminKeyGuard],
  exports: [AuthService, JwtGuard, AdminKeyGuard, JwtOrAdminKeyGuard, JwtModule],
})
export class AuthModule {}
