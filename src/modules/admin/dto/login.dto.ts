import { IsEmail, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@empresa.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'senha123' })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiHideProperty()
  @IsString()
  @IsOptional()
  secret?: string;
}
