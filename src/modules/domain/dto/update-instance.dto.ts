import { IsString, IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInstanceDto {
  @ApiProperty({ description: 'ID of the merchant to update', example: '59538de5-ec28-421d-ae75-4c2b4e74f98b' })
  @IsString()
  @IsNotEmpty()
  merchant_id: string;

  @ApiProperty({ description: 'Whether to reject incoming voice calls', example: false })
  @IsBoolean()
  @IsNotEmpty()
  rejectCall: boolean;
}
