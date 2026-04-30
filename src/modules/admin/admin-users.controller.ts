import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiSecurity,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtOrAdminKeyGuard } from '../../auth/guards/jwt-or-admin-key.guard';
import { AdminUsersService } from './admin-users.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';

@ApiTags('Admin Users')
@ApiBearerAuth('JWT')
@ApiSecurity('AdminKey')
@UseGuards(JwtOrAdminKeyGuard)
@Controller('api/v1/admin/users')
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new AdminUser' })
  @ApiResponse({ status: 201, description: 'AdminUser created successfully' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  async create(@Body() dto: CreateAdminUserDto) {
    return this.adminUsersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all AdminUsers with pagination and filters' })
  @ApiQuery({ name: 'isActive', required: false, type: String, description: 'Filter by active status' })
  @ApiQuery({ name: 'type', required: false, type: String, description: 'Filter by user type' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20, max: 100)' })
  @ApiResponse({ status: 200, description: 'List of AdminUsers' })
  async findAll(
    @Query('isActive') isActive?: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.adminUsersService.findAll({ isActive, type, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an AdminUser by ID' })
  @ApiResponse({ status: 200, description: 'AdminUser details' })
  @ApiResponse({ status: 404, description: 'AdminUser not found' })
  async findById(@Param('id') id: string) {
    return this.adminUsersService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an AdminUser' })
  @ApiResponse({ status: 200, description: 'AdminUser updated successfully' })
  @ApiResponse({ status: 404, description: 'AdminUser not found' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  async update(@Param('id') id: string, @Body() dto: UpdateAdminUserDto) {
    return this.adminUsersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an AdminUser' })
  @ApiResponse({ status: 200, description: 'AdminUser deleted successfully' })
  @ApiResponse({ status: 404, description: 'AdminUser not found' })
  async remove(@Param('id') id: string) {
    return this.adminUsersService.remove(id);
  }
}
