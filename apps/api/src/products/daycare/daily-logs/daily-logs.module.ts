import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DailyLogService } from './services/daily-log.service';
import { DailyLogController } from './controllers/daily-log.controller';
import { DatabaseModule } from '@core/database/database.module';

@Module({
  imports: [
    DatabaseModule,
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [DailyLogController],
  providers: [DailyLogService],
})
export class DailyLogsModule {}
