import { Controller, Get, Post, Body, UseGuards, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AcademicPeriodService } from '../services/academic-period.service';
import { CreateAcademicPeriodDto } from '../dto/create-period.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('academic-periods')
@UseGuards(AuthGuard('jwt'))
export class AcademicPeriodController {
  constructor(private readonly periodService: AcademicPeriodService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateAcademicPeriodDto) {
    return this.periodService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.periodService.findAll(tenant.id);
  }

  @Get(':id')
  findOne(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.periodService.findOne(tenant.id, id);
  }
}
