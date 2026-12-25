import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SuperAdminController } from './controllers/super-admin.controller';
import { SuperAdminService } from './services/super-admin.service';
import { SuperAdminGuard } from '../common/guards/super-admin.guard';

@Module({
  imports: [DatabaseModule],
  controllers: [SuperAdminController],
  providers: [SuperAdminService, SuperAdminGuard],
})
export class SuperAdminModule {}
