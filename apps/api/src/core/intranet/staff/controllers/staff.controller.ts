import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Logger, Query } from '@nestjs/common';
import { StaffService } from '../services/staff.service';
import { JwtAuthGuard } from '../../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../../common/decorators/tenant.decorator';

@Controller('staff')
@UseGuards(JwtAuthGuard)
export class StaffController {
  private readonly logger = new Logger(StaffController.name);

  constructor(private readonly staffService: StaffService) {}

  @Get()
  async findAll(@CurrentTenant() tenant: any, @Query('all') all: string) {
    return this.staffService.findAll(tenant.id, all === 'true');
  }

  @Post()
  async create(@CurrentTenant() tenant: any, @Body() data: any) {
    this.logger.log(`POST /staff - Tenant: ${tenant?.id} - Email: ${data?.email}`);
    try {
        return await this.staffService.create(tenant.id, data);
    } catch (error) {
        this.logger.error(`Error in POST /staff: ${error.message}`);
        throw error;
    }
  }

  @Patch(':id')
  async update(@CurrentTenant() tenant: any, @Param('id') id: string, @Body() data: any) {
    return this.staffService.update(id, tenant.id, data);
  }

  @Delete(':id')
  async delete(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.staffService.delete(id, tenant.id);
  }

  @Get('logs')
  async getLogs(@CurrentTenant() tenant: any) {
    return this.staffService.getLogs(tenant.id);
  }

  @Get('attendance/today')
  async getAttendanceToday(@CurrentTenant() tenant: any) {
    return this.staffService.getAttendanceToday(tenant.id);
  }

  @Post('attendance')
  async logAttendance(@CurrentTenant() tenant: any, @Body() data: any) {
    return this.staffService.logAttendance(tenant.id, data.tenantUserId, data.status, data.notes);
  }
}
