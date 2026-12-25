import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { MedicalService } from '../services/medical.service';
import { UpdateMedicalRecordDto } from '../dto/update-medical-record.dto';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('medical')
@UseGuards(JwtAuthGuard)
export class MedicalController {
  constructor(private readonly medicalService: MedicalService) {}

  @Get(':studentId')
  findOne(@CurrentTenant() tenant: any, @Param('studentId') studentId: string) {
    return this.medicalService.getByStudent(tenant.id, studentId);
  }

  @Put(':studentId')
  upsert(
    @CurrentTenant() tenant: any,
    @Param('studentId') studentId: string,
    @Body() dto: UpdateMedicalRecordDto,
  ) {
    return this.medicalService.upsert(tenant.id, studentId, dto);
  }
}
