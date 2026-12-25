import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { FeeService } from '../services/fee.service';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';
import { RolesGuard } from '@core/common/guards/roles.guard';
import { Roles } from '@core/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { CreateFeeDto } from '../dto/create-fee.dto';

@Controller('finance/fees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FeeController {
  constructor(private readonly feeService: FeeService) {}

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.feeService.findAll(tenant.id);
  }

  @Roles(UserRole.ADMIN, UserRole.OWNER)
  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateFeeDto) {
    return this.feeService.create(tenant.id, dto);
  }
}
