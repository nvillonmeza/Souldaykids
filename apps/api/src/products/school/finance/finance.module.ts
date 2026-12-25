import { Module } from '@nestjs/common';
import { FinanceService } from './services/finance.service';
import { FeeService } from './services/fee.service';
import { PaymentService } from './services/payment.service';
import { FinanceController } from './controllers/finance.controller';
import { FeeController } from './controllers/fee.controller';
import { DatabaseModule } from '@core/database/database.module';
import { RolesGuard } from '@core/common/guards/roles.guard';

@Module({
  imports: [DatabaseModule],
  controllers: [FinanceController, FeeController],
  providers: [FinanceService, FeeService, PaymentService, RolesGuard],
  exports: [FinanceService, FeeService, PaymentService],
})

export class FinanceModule {}
