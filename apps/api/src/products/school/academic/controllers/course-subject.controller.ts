import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CourseSubjectService } from '../services/course-subject.service';
import { CreateCourseSubjectDto } from '../dto/create-course-subject.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('course-subjects')
@UseGuards(AuthGuard('jwt'))
export class CourseSubjectController {
  constructor(private readonly service: CourseSubjectService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateCourseSubjectDto) {
    return this.service.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any, @Query('courseId') courseId?: string) {
    return this.service.findAll(tenant.id, courseId);
  }
}
