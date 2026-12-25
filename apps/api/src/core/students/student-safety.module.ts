import { Module } from '@nestjs/common';
import { StudentSafetyController } from './controllers/student-safety.controller';
import { InternalLogsController } from './controllers/internal-logs.controller';
import { StudentSafetyService } from './services/student-safety.service';
import { InternalLogsService } from './services/internal-logs.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [StudentSafetyController, InternalLogsController],
  providers: [StudentSafetyService, InternalLogsService],
  exports: [StudentSafetyService, InternalLogsService],
})
export class StudentSafetyModule {}
