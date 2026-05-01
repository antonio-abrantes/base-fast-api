import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DomainController } from './domain.controller';
import { DomainService } from './domain.service';

@Module({
  imports: [HttpModule],
  controllers: [DomainController],
  providers: [DomainService],
})
export class DomainModule {}
