import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { MediaStorageService } from '@core/common/services/media-storage.service';
import { TransactionalMailService } from '@core/common/services/transactional-mail.service';
import { StudentService } from './services/student.service';
import { StudentController } from './controllers/student.controller';
import { PublicEnrollmentController } from './controllers/public-enrollment.controller';
import { EnrollmentService } from './services/enrollment.service';
import { EnrollmentController } from './controllers/enrollment.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [StudentController, PublicEnrollmentController, EnrollmentController],
  providers: [StudentService, EnrollmentService, MediaStorageService, TransactionalMailService],
  exports: [StudentService, EnrollmentService],
})
export class EnrollmentModule {}
