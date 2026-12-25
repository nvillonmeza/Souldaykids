import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProgramService } from '../services/program.service';
import { CreateProgramDto } from '../dto/create-program.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('programs')
@UseGuards(AuthGuard('jwt'))
export class ProgramController {
  constructor(private readonly programService: ProgramService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateProgramDto) {
    return this.programService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.programService.findAll(tenant.id);
  }
}
