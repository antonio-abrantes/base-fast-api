import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../cache/cache.service';
import { AuthService } from '../../auth/auth.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';

// Fields to exclude from responses
const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  type: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
    private readonly authService: AuthService,
  ) {}

  async create(dto: CreateAdminUserDto) {
    // Check email uniqueness
    const existing = await this.prisma.adminUser.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.authService.hashPassword(dto.password);

    const user = await this.prisma.adminUser.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        type: dto.type || 'admin',
      },
      select: adminUserSelect,
    });

    return user;
  }

  async findAll(query: {
    isActive?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.isActive !== undefined) {
      where.isActive = query.isActive === 'true';
    }
    if (query.type) {
      where.type = query.type;
    }

    const [data, total] = await Promise.all([
      this.prisma.adminUser.findMany({
        where,
        select: adminUserSelect,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adminUser.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id },
      select: adminUserSelect,
    });

    if (!user) {
      throw new NotFoundException('AdminUser not found');
    }

    return user;
  }

  async update(id: string, dto: UpdateAdminUserDto) {
    // Check existence
    const existing = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('AdminUser not found');
    }

    // Check email uniqueness if changing email
    if (dto.email && dto.email !== existing.email) {
      const emailTaken = await this.prisma.adminUser.findUnique({
        where: { email: dto.email },
      });
      if (emailTaken) {
        throw new ConflictException('Email already registered');
      }
    }

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.password) {
      data.passwordHash = await this.authService.hashPassword(dto.password);
    }

    const user = await this.prisma.adminUser.update({
      where: { id },
      data,
      select: adminUserSelect,
    });

    // Invalidate cache
    await this.cacheService.del(`admin-user:${id}`);
    await this.cacheService.del(`admin-user:email:${existing.email}`);
    if (dto.email && dto.email !== existing.email) {
      await this.cacheService.del(`admin-user:email:${dto.email}`);
    }

    return user;
  }

  async remove(id: string) {
    const existing = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('AdminUser not found');
    }

    await this.prisma.adminUser.delete({ where: { id } });

    // Invalidate cache
    await this.cacheService.del(`admin-user:${id}`);
    await this.cacheService.del(`admin-user:email:${existing.email}`);

    return { message: 'AdminUser removido com sucesso' };
  }
}
