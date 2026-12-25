import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { TenantsService } from '../services/tenants.service';
import { UpdateTenantSettingsDto } from '../dto/update-tenant-settings.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('public-settings')
  getPublicSettings(@CurrentTenant() tenant: any) {
    if (!tenant) return { error: 'Tenant not identified' };
    return this.tenantsService.getPublicInfo(tenant.id);
  }

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  getSettings(@CurrentTenant() tenant: any) {
    return this.tenantsService.getSettings(tenant.id);
  }

  @Put('settings')
  @UseGuards(JwtAuthGuard)
  updateSettings(
    @CurrentTenant() tenant: any,
    @Body() dto: UpdateTenantSettingsDto,
  ) {
    return this.tenantsService.updateSettings(tenant.id, dto);
  }
}
