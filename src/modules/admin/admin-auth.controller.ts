import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from '../../auth/auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { env } from '../../config/env.config';

@ApiTags('Admin Auth')
@Controller('api/v1/admin/auth')
export class AdminAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin login — returns JWT access token' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or inactive user' })
  async login(@Body() dto: LoginDto) {
    if (dto.secret) {
      if (!env.ADMIN_SECRET_ENABLED) {
        throw new UnauthorizedException('Master login is disabled');
      }
      if (dto.secret !== env.ADMIN_SECRET) {
        throw new UnauthorizedException('Invalid master secret');
      }
      return this.authService.masterLogin();
    }

    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email and password must be provided');
    }

    return this.authService.login(dto.email, dto.password);
  }
}
