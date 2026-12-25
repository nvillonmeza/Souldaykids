import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EvaluationConfigService } from '../services/evaluation-config.service';
import { CreateEvaluationConfigDto } from '../dto/create-evaluation-config.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('evaluation-configs')
@UseGuards(AuthGuard('jwt'))
export class EvaluationConfigController {
  constructor(private readonly configService: EvaluationConfigService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateEvaluationConfigDto) {
    return this.configService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.configService.findAll(tenant.id);
  }
}
