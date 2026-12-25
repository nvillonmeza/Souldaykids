import { Controller, Get, Post, Patch, Body, Param, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WebAdminService } from './web-admin.service';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('web-admin')
export class WebAdminController {
  constructor(private readonly webAdminService: WebAdminService) {}

  // ENDPOINTS PÚBLICOS (Para la web souldaykids.com)
  @Post('appointments/public')
  createPublicAppointment(@CurrentTenant() tenant: any, @Body() dto: any) {
    return this.webAdminService.createAppointment(tenant.id, dto);
  }

  @Post('contact/public')
  createPublicContact(@CurrentTenant() tenant: any, @Body() dto: any) {
    return this.webAdminService.createContactMessage(tenant.id, dto);
  }

  // ENDPOINTS PRIVADOS (Para el Web Panel Administrativo)
  @Get('appointments')
  @UseGuards(AuthGuard('jwt'))
  findAllAppointments(@CurrentTenant() tenant: any) {
    return this.webAdminService.findAllAppointments(tenant.id);
  }

  @Patch('appointments/:id/status')
  @UseGuards(AuthGuard('jwt'))
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.webAdminService.updateAppointmentStatus(id, status);
  }

  @Get('contact')
  @UseGuards(AuthGuard('jwt'))
  findAllMessages(@CurrentTenant() tenant: any) {
    return this.webAdminService.findAllContactMessages(tenant.id);
  }

  @Patch('contact/:id/read')
  @UseGuards(AuthGuard('jwt'))
  markAsRead(@Param('id') id: string) {
    return this.webAdminService.markMessageAsRead(id);
  }
}
