import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EnrollmentService } from '../services/enrollment.service';
import { CreateEnrollmentDto } from '../dto/create-enrollment.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('enrollments')
@UseGuards(AuthGuard('jwt'))
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentService.enroll(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.enrollmentService.findAll(tenant.id);
  }

  @Delete(':id')
  remove(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.enrollmentService.remove(tenant.id, id);
  }
}
