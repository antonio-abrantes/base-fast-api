import { Module, Global } from '@nestjs/common';
import { ServiceDatabaseService } from './service-database.service';

@Global()
@Module({
  providers: [ServiceDatabaseService],
  exports: [ServiceDatabaseService],
})
export class ServiceDatabaseModule {}
