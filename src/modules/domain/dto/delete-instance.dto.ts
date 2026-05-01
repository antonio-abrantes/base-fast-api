import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteInstanceDto {
  @ApiProperty({ description: 'Name of the mapped instance', example: 'agent-2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78' })
  @IsString()
  @IsNotEmpty()
  instance_name: string;

  @ApiProperty({ description: 'User API Token to validate deletion payload', example: '27F84676-4A1F-47D6-bE96-A424A67E78DA' })
  @IsString()
  @IsNotEmpty()
  user_api_key: string;
}
