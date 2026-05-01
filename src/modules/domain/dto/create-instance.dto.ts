import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInstanceDto {
  @ApiProperty({ description: 'ID of the merchant requesting the instance', example: 'f0e69d51-6ee2-4ec0-a7d0-052ec656f5f8' })
  @IsUUID()
  @IsNotEmpty()
  merchant_id: string;

  @ApiProperty({ description: 'Name of the instance (bot name)', example: 'Atendente Bot', required: false })
  @IsString()
  @IsOptional()
  instance_name?: string = 'Atendente Bot';

  @ApiProperty({ description: 'Token mapping to the instance_api_key', example: '3BEC344D-6269-00A1-F08F-876FEDC751DD' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ description: 'Phone number to connect from the client', example: '5583000000000', required: false })
  @IsString()
  @IsOptional()
  number?: string = '5583000000000';

  @ApiProperty({ description: 'Configuration whether to reject incoming calls', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  rejectCall?: boolean = true;
}
