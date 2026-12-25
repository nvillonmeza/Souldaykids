import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GradeService } from '../services/grade.service';
import { CreateGradeDto } from '../dto/create-grade.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('grades')
@UseGuards(AuthGuard('jwt'))
export class GradeController {
  constructor(private readonly gradeService: GradeService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateGradeDto) {
    return this.gradeService.create(tenant.id, dto);
  }

  @Get()
  findBySubject(
    @CurrentTenant() tenant: any,
    @Query('courseSubjectId') courseSubjectId: string,
    @Query('term') term?: string,
  ) {
    return this.gradeService.findByCourseSubject(
      tenant.id,
      courseSubjectId,
      term,
    );
  }

  @Get('my-grades')
  findMyGrades(
    @CurrentTenant() tenant: any,
    @Body('studentId') studentId?: string,
  ) {
    // In a real scenario, we extract studentId from the authenticated user's profile
    // For now, if studentId is passed we use it, otherwise we'd search the student table
    return this.gradeService.findByStudent(tenant.id, studentId);
  }
}
