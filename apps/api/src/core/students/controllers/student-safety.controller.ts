import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
  Req,
} from '@nestjs/common';
import { StudentSafetyService } from '../services/student-safety.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('students/:studentId/safety')
@UseGuards(JwtAuthGuard)
export class StudentSafetyController {
  constructor(private readonly safetyService: StudentSafetyService) {}

  // PICKUPS
  @Get('pickups')
  getPickups(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
  ) {
    return this.safetyService.getAuthorizedPickups(tenant.id, studentId);
  }

  @Post('pickups')
  addPickup(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
    @Body() body: any,
  ) {
    return this.safetyService.addAuthorizedPickup(tenant.id, studentId, body);
  }

  @Delete('pickups/:pickupId')
  removePickup(
    @Param('pickupId') pickupId: string,
    @CurrentTenant() tenant: any,
  ) {
    return this.safetyService.removeAuthorizedPickup(tenant.id, pickupId);
  }

  // INCIDENTS
  @Get('incidents')
  getIncidents(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
  ) {
    return this.safetyService.getStudentIncidents(tenant.id, studentId);
  }

  @Post('incidents')
  reportIncident(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.safetyService.reportIncident(
      tenant.id,
      studentId,
      req.user.userId,
      body,
    );
  }

  // MEDICAL (Wrapper for specific safety view)
  @Get('medical')
  getMedical(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
  ) {
    return this.safetyService.getMedicalRecord(tenant.id, studentId);
  }

  @Put('medical')
  updateMedical(
    @Param('studentId') studentId: string,
    @CurrentTenant() tenant: any,
    @Body() body: any,
  ) {
    return this.safetyService.updateMedicalRecord(tenant.id, studentId, body);
  }
}
