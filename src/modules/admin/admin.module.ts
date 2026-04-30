import { Module } from '@nestjs/common';
import { AdminUsersController } from './admin-users.controller';
import { AdminAuthController } from './admin-auth.controller';
import { AdminUsersService } from './admin-users.service';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [AdminUsersController, AdminAuthController],
  providers: [AdminUsersService],
  exports: [AdminUsersService],
})
export class AdminModule {}
