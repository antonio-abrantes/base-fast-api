import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class RestartInstanceDto {
  @ApiProperty({
    description: 'The Evolution WhatsApp Instance Name',
    example: 'agent-2fc5e5c4-b1e6-4f49-bd94-7f2afd605f78',
  })
  @IsString()
  @IsNotEmpty()
  instance_name: string;
}
