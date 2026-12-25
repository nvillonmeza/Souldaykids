import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DailyLogService } from './services/daily-log.service';
import { DailyLogController } from './controllers/daily-log.controller';
import { DatabaseModule } from '@core/database/database.module';
import { MediaStorageService } from '@core/common/services/media-storage.service';

@Module({
  imports: [
    DatabaseModule,
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [DailyLogController],
  providers: [DailyLogService, MediaStorageService],
})
export class DailyLogsModule {}
