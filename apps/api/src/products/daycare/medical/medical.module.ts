import { Module } from '@nestjs/common';
import { MedicalService } from './services/medical.service';
import { MedicalController } from './controllers/medical.controller';
import { DatabaseModule } from '@core/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [MedicalController],
  providers: [MedicalService],
})
export class MedicalModule {}
