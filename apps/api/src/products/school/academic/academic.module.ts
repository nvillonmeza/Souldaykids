import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { AcademicPeriodService } from './services/academic-period.service';
import { AcademicPeriodController } from './controllers/academic-period.controller';
import { ProgramService } from './services/program.service';
import { ProgramController } from './controllers/program.controller';
import { SubjectService } from './services/subject.service';
import { SubjectController } from './controllers/subject.controller';
import { EvaluationConfigService } from './services/evaluation-config.service';
import { EvaluationConfigController } from './controllers/evaluation-config.controller';
import { CourseService } from './services/course.service';
import { CourseController } from './controllers/course.controller';
import { CourseSubjectService } from './services/course-subject.service';
import { CourseSubjectController } from './controllers/course-subject.controller';
import { CalendarService } from './services/calendar.service';
import { CalendarController } from './controllers/calendar.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [
    AcademicPeriodController,
    ProgramController,
    SubjectController,
    EvaluationConfigController,
    CourseController,
    CourseSubjectController,
    CalendarController,
  ],
  providers: [
    AcademicPeriodService,
    ProgramService,
    SubjectService,
    EvaluationConfigService,
    CourseService,
    CourseSubjectService,
    CalendarService,
  ],
  exports: [
    AcademicPeriodService,
    ProgramService,
    SubjectService,
    EvaluationConfigService,
    CourseService,
    CourseSubjectService,
    CalendarService,
  ],
})
export class AcademicModule {}
