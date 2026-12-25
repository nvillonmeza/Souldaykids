import {
  Controller,
  Delete,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DailyLogService } from '../services/daily-log.service';
import { CreateDailyLogDto } from '../dto/create-daily-log.dto';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';
import { Roles } from '@core/common/decorators/roles.decorator';
import { RolesGuard } from '@core/common/guards/roles.guard';
import { UserRole } from '@prisma/client';

@Controller('daily-logs')
@UseGuards(JwtAuthGuard)
export class DailyLogController {
  constructor(private readonly dailyLogService: DailyLogService) {}

  // ─── Upload de imagen/video para bitácora ────────────────────────────────
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadMedia(
    @CurrentTenant() tenant: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.dailyLogService.uploadMedia(tenant.id, file);
  }

  // ─── Crear registro ──────────────────────────────────────────────────────
  @Post()
  create(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Body() dto: CreateDailyLogDto,
  ) {
    return this.dailyLogService.create(tenant.id, req.user.userId, dto);
  }

  // ─── Listar todos ────────────────────────────────────────────────────────
  @Get()
  findAll(@CurrentTenant() tenant: any, @Req() req: any) {
    return this.dailyLogService.findAll(tenant.id, req.user.userId, req.user.role);
  }

  // ─── Por alumno ──────────────────────────────────────────────────────────
  @Get('student/:studentId')
  findByStudent(
    @CurrentTenant() tenant: any,
    @Param('studentId') studentId: string,
    @Query('date') date?: string,
  ) {
    return this.dailyLogService.findByStudent(tenant.id, studentId, date);
  }

  // ─── Por fecha ───────────────────────────────────────────────────────────
  @Get('date/:date')
  findByDate(@CurrentTenant() tenant: any, @Param('date') date: string) {
    return this.dailyLogService.findByDate(tenant.id, date);
  }

  // ─── Eliminar (solo admin/owner) ─────────────────────────────────────────
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OWNER)
  remove(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.dailyLogService.remove(tenant.id, id);
  }
}
