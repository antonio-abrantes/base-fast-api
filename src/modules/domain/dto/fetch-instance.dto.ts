import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class FetchInstanceDto {
  @ApiProperty({
    description: 'The Merchant ID associated with the instance',
    example: '2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78',
  })
  @IsString()
  @IsNotEmpty()
  merchantId: string;

  @ApiProperty({
    description: 'The explicit instance name (optional, from query)',
    example: 'agent-2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78',
    required: false,
  })
  @IsString()
  @IsOptional()
  instance_name?: string;
}
