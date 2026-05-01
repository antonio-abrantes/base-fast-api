import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DisconnectInstanceDto {
  @ApiProperty({ description: 'Name of the mapped instance', example: 'agent-2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78' })
  @IsString()
  @IsNotEmpty()
  instance_name: string;

  @ApiProperty({ description: 'User API Token to validate disconnection payload', example: '43207A61-B3F6-8E73-7139-35337D408BFA' })
  @IsString()
  @IsNotEmpty()
  user_api_key: string;
}
