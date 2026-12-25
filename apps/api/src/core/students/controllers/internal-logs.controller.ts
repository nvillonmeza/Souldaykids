import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  InternalLogsService,
  CreateInternalLogDto,
  UpdateInternalLogDto,
} from '../services/internal-logs.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { UserRole } from '@prisma/client';

@Controller('internal-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.OWNER, UserRole.TEACHER)
export class InternalLogsController {
  constructor(private readonly internalLogsService: InternalLogsService) {}

  @Get()
  findAll(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Query('studentId') studentId?: string,
    @Query('type') type?: string,
  ) {
    return this.internalLogsService.findAll(tenant.id, req.user.role, {
      studentId,
      type,
    });
  }

  @Post()
  create(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Body() dto: CreateInternalLogDto,
  ) {
    return this.internalLogsService.create(
      tenant.id,
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  @Put(':id')
  update(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateInternalLogDto,
  ) {
    return this.internalLogsService.update(
      tenant.id,
      id,
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.OWNER, UserRole.TEACHER)
  remove(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.internalLogsService.remove(
      tenant.id,
      id,
      req.user.userId,
      req.user.role,
    );
  }
}
