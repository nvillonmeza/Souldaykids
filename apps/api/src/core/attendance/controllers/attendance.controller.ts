import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Param,
  Req,
} from '@nestjs/common';
import { AttendanceService } from '../services/attendance.service';
import {
  CreateAttendanceDto,
  BulkAttendanceDto,
} from '../dto/create-attendance.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '@prisma/client';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  // ─── Control QR de Ingreso / Retiro ─────────────────────────────────────────
  @Get('qr/today')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.TEACHER)
  getTodayQrLogs(@CurrentTenant() tenant: any) {
    return this.attendanceService.getTodayQrLogs(tenant.id);
  }

  @Get('qr/badge/:studentId')
  getQrBadge(
    @CurrentTenant() tenant: any,
    @Param('studentId') studentId: string,
  ) {
    return this.attendanceService.getQrBadge(tenant.id, studentId);
  }

  @Post('qr/verify')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.TEACHER)
  verifyQr(
    @CurrentTenant() tenant: any,
    @Body() body: any,
  ) {
    return this.attendanceService.verifyQr(tenant.id, body);
  }

  @Post('qr/check')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.TEACHER)
  recordQrCheck(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.attendanceService.recordQrCheck(
      tenant.id,
      req.user.userId,
      body,
    );
  }

  // ─── Asistencia tradicional ─────────────────────────────────────────────────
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
