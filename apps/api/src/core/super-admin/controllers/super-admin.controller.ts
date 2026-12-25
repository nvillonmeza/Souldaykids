import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SuperAdminGuard } from '../../common/guards/super-admin.guard';
import { SuperAdminService } from '../services/super-admin.service';
import { CreateSuperTenantDto } from '../dto/create-super-tenant.dto';
import { UpdateTenantStatusDto } from '../dto/update-tenant-status.dto';
import { UpdateUserStatusDto } from '../dto/update-user-status.dto';
import { ListTenantsQueryDto } from '../dto/list-tenants-query.dto';
import { ListUsersQueryDto } from '../dto/list-users-query.dto';
import { UpdateTenantPlanDto } from '../dto/update-tenant-plan.dto';
import { CreateTenantUserDto } from '../dto/create-tenant-user.dto';
import { UpdateTenantSettingsDto } from '../dto/update-tenant-settings.dto';
import { CreateSaasPlanDto, UpdateSaasPlanDto } from '../dto/saas-plan.dto';

@Controller('super-admin')
@UseGuards(SuperAdminGuard)
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) { }

  // ... (keep existing)

  /*
  @Get('plans')
  listPlans() {
    return this.superAdminService.listPlans();
  }

  @Post('plans')
  createPlan(@Body() dto: CreateSaasPlanDto) {
    return this.superAdminService.createPlan(dto);
  }

  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: UpdateSaasPlanDto) {
    return this.superAdminService.updatePlan(id, dto);
  }
  */

  @Get('me')
  me(@Req() req: any) {
    if (!req.user?.userId) {
      return { authMode: 'api-key', superAdmin: req.superAdmin };
    }
    return this.superAdminService.getMe(req.user.userId);
  }

  @Get('tenants')
  listTenants(@Query() query: ListTenantsQueryDto) {
    return this.superAdminService.listTenants(query);
  }

  @Post('tenants')
  createTenant(@Body() dto: CreateSuperTenantDto) {
    return this.superAdminService.createTenant(dto);
  }

  @Get('tenants/:id')
  getTenant(@Param('id') id: string) {
    return this.superAdminService.getTenantById(id);
  }

  @Get('tenants/:id/directory')
  getTenantDirectory(@Param('id') id: string) {
    return this.superAdminService.getTenantDirectory(id);
  }

  @Post('tenants/:id/users')
  createTenantUser(@Param('id') id: string, @Body() dto: CreateTenantUserDto) {
    return this.superAdminService.createTenantUser(id, dto);
  }

  @Patch('tenants/:id/status')
  updateTenantStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTenantStatusDto,
  ) {
    return this.superAdminService.updateTenantStatus(id, dto.status);
  }

  @Patch('tenants/:id/plan')
  updateTenantPlan(@Param('id') id: string, @Body() dto: UpdateTenantPlanDto) {
    return this.superAdminService.updateTenantPlan(id, dto.plan);
  }

  @Patch('tenants/:id/settings')
  updateTenantSettings(
    @Param('id') id: string,
    @Body() dto: UpdateTenantSettingsDto,
  ) {
    return this.superAdminService.updateTenantSettings(id, dto);
  }

  @Get('users')
  listUsers(@Query() query: ListUsersQueryDto) {
    return this.superAdminService.listUsers(query);
  }

  @Get('billing/summary')
  getBillingSummary() {
    return this.superAdminService.getBillingSummary();
  }

  @Patch('users/:id/status')
  updateUserStatus(@Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.superAdminService.updateUserStatus(id, dto.status);
  }
}
