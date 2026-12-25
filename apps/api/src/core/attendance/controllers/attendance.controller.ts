import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Param,
} from '@nestjs/common';
import { AttendanceService } from '../services/attendance.service';
import {
  CreateAttendanceDto,
  BulkAttendanceDto,
} from '../dto/create-attendance.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateAttendanceDto) {
    return this.attendanceService.create(tenant.id, dto);
  }

  @Post('bulk')
  bulkCreate(@CurrentTenant() tenant: any, @Body() dto: BulkAttendanceDto) {
    return this.attendanceService.bulkCreate(tenant.id, dto);
  }

  @Get('course/:courseId')
  findByCourse(
    @CurrentTenant() tenant: any,
    @Param('courseId') courseId: string,
    @Query('date') date?: string,
  ) {
    return this.attendanceService.findByCourse(tenant.id, courseId, date);
  }

  @Get('student/:studentId')
  findByStudent(
    @CurrentTenant() tenant: any,
    @Param('studentId') studentId: string,
  ) {
    return this.attendanceService.findByStudent(tenant.id, studentId);
  }

  @Get('student/:studentId/stats')
  getStudentStats(
    @CurrentTenant() tenant: any,
    @Param('studentId') studentId: string,
  ) {
    return this.attendanceService.getStudentStats(tenant.id, studentId);
  }
}
