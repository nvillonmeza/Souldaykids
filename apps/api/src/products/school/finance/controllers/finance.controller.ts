import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FinanceService } from '../services/finance.service';
import { PaymentService } from '../services/payment.service';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';
import { RolesGuard } from '@core/common/guards/roles.guard';
import { Roles } from '@core/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('finance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceController {
  constructor(
    private readonly finService: FinanceService,
    private readonly paymentService: PaymentService,
  ) {}

  @Get('students/:studentId/invoices')
  async getInvoices(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
    @Req() req: any,
  ) {
    const user = req.user;
    
    // Si el usuario es GUARDIAN, verificar que sea el padre del estudiante
    if (user.role === UserRole.GUARDIAN) {
        await this.finService.verifyGuardianAccess(user.id, studentId, tenant.id);
    }

    return this.finService.getStudentInvoices(tenant.id, studentId);
  }

  @Get('invoices')
  async getMyInvoices(@CurrentTenant() tenant: any, @Req() req: any) {
    return this.finService.getGuardianInvoices(tenant.id, req.user.userId, req.user.role);
  }

  @Roles(UserRole.ADMIN, UserRole.OWNER)
  @Post('invoices')
  createInvoice(@Body() body: any, @CurrentTenant() tenant: any) {
    return this.finService.createInvoice(tenant.id, body);
  }

  @Post('payments')
  registerPayment(@Body() body: any, @CurrentTenant() tenant: any) {
    return this.finService.registerPayment(tenant.id, body.invoiceId, body);
  }

  @Get('payments')
  getPayments(@CurrentTenant() tenant: any) {
    return this.paymentService.findAll(tenant.id);
  }

  @Roles(UserRole.ADMIN, UserRole.OWNER)
  @Post('payments/:id/verify')
  verifyPayment(
    @Param('id') id: string,
    @Body() body: any,
    @CurrentTenant() tenant: any,
  ) {
    return this.finService.verifyPayment(tenant.id, id, body.status);
  }
}
