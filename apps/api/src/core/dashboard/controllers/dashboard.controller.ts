import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from '../services/dashboard.service';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('education/dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getStats(@CurrentTenant() tenant: any) {
    return this.dashboardService.getStats(tenant.id);
  }
}
