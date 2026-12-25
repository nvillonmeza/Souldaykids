import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { GradeService } from './services/grade.service';
import { GradeController } from './controllers/grade.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [GradeController],
  providers: [GradeService],
  exports: [GradeService],
})
export class GradesModule {}
