import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Core Modules (Shared foundation)
import { DatabaseModule } from '@core/database/database.module';
import { InfrastructureModule } from '@core/common/infrastructure.module';
import { AuthModule } from '@core/auth/auth.module';
import { TenantsModule } from '@core/tenants/tenants.module';
import { BulletinModule } from '@core/bulletin/bulletin.module';
import { MessagingModule } from '@core/messaging/messaging.module';
import { IntranetModule } from '@core/intranet/intranet.module';
import { SuperAdminModule } from '@core/super-admin/super-admin.module';
import { AttendanceModule } from '@core/attendance/attendance.module';
import { StudentSafetyModule } from '@core/students/student-safety.module';
import { TenantMiddleware } from '@core/common/middleware/tenant.middleware';
import { DashboardModule } from '@core/dashboard/dashboard.module';

// Product Specific Modules: DAYCARE
import { DailyLogsModule } from '@products/daycare/daily-logs/daily-logs.module';
import { MedicalModule } from '@products/daycare/medical/medical.module';

// Product Specific Modules: SCHOOL
import { AcademicModule } from '@products/school/academic/academic.module';
import { EnrollmentModule } from '@products/school/enrollment/enrollment.module';
import { GradesModule } from '@products/school/grades/grades.module';
import { FinanceModule } from '@products/school/finance/finance.module';
import { TasksModule } from '@products/school/tasks/tasks.module';

// Core modules always active
const coreModules = [
  DatabaseModule,
  InfrastructureModule,
  AuthModule,
  TenantsModule,
  BulletinModule,
  MessagingModule,
  IntranetModule,
  SuperAdminModule,
  AttendanceModule,
  DashboardModule,
];

// Product Mode detection from Env
const productMode = process.env.PRODUCT_MODE || 'ALL'; // ALL, DAYCARE, SCHOOL, UNIVERSITY

const productModules: any[] = [];

if (productMode === 'ALL' || productMode === 'DAYCARE') {
  productModules.push(DailyLogsModule, StudentSafetyModule, MedicalModule, EnrollmentModule, FinanceModule, TasksModule, AcademicModule, GradesModule);
}

if (productMode === 'ALL' || productMode === 'SCHOOL' || productMode === 'UNIVERSITY') {
  productModules.push(AcademicModule, EnrollmentModule, GradesModule, FinanceModule, TasksModule);
}



@Module({
  imports: [...coreModules, ...productModules],
  controllers: [AppController],
  providers: [AppService, TenantMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude(
        { path: '', method: RequestMethod.ALL },
        { path: 'auth/login', method: RequestMethod.ALL },
        { path: 'auth/register', method: RequestMethod.ALL },
        { path: 'auth/tenant', method: RequestMethod.ALL }, // global endpoint - no tenant header needed
        { path: 'auth/profile', method: RequestMethod.ALL },
        { path: 'enrollment/public-registration', method: RequestMethod.POST },
        { path: 'super-admin', method: RequestMethod.ALL },
        { path: 'super-admin/(.*)', method: RequestMethod.ALL },
      )
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
