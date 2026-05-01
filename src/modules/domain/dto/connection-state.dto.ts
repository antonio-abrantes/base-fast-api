import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetConnectionStateDto {
  @ApiProperty({ description: 'Name of the mapped instance', example: 'agent-2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78' })
  @IsString()
  @IsNotEmpty()
  instance_name: string;

  @ApiProperty({ description: 'Merchant ID', example: '2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78', required: false })
  @IsString()
  @IsOptional()
  merchantId?: string;
}
