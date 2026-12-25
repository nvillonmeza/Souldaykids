import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SubjectService } from '../services/subject.service';
import { CreateSubjectDto } from '../dto/create-subject.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('subjects')
@UseGuards(AuthGuard('jwt'))
export class SubjectController {
  constructor(private readonly subjectService: SubjectService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateSubjectDto) {
    return this.subjectService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.subjectService.findAll(tenant.id);
  }
}
