import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CourseService } from '../services/course.service';
import { CreateCourseDto } from '../dto/create-course.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('courses')
@UseGuards(AuthGuard('jwt'))
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateCourseDto) {
    return this.courseService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any) {
    return this.courseService.findAll(tenant.id);
  }

  @Post(':id')
  update(
    @CurrentTenant() tenant: any,
    @Param('id') id: string,
    @Body() dto: CreateCourseDto, // Usamos el DTO para que el Whitelist lo reconozca
  ) {
    return this.courseService.update(tenant.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.courseService.remove(tenant.id, id);
  }
}
