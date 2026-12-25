import { Controller, Get, Post, Delete, Body, UseGuards, Param, NotFoundException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StudentService } from '../services/student.service';
import { CreateStudentDto } from '../dto/create-student.dto';
import { UpdateAdmissionFichaDto } from '../dto/update-admission-ficha.dto';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';
import { CurrentUser } from '@core/common/decorators/user.decorator';

import { SubmitAdmissionDto } from '../dto/submit-admission.dto';

@Controller('students')
@UseGuards(AuthGuard('jwt'))
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateStudentDto) {
    return this.studentService.create(tenant.id, dto);
  }

  @Get()
  findAll(@CurrentTenant() tenant: any, @CurrentUser() user: any) {
    return this.studentService.findAll(tenant.id, user.userId, user.role);
  }

  @Get(':id/admission-status')
  async getStatus(@CurrentTenant() tenant: any, @Param('id') id: string) {
    const status = await this.studentService.getAdmissionStatus(tenant.id, id);
    if (!status) throw new NotFoundException('Estudiante no encontrado');
    return status;
  }

  @Get(':id')
  findOne(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.studentService.findOne(tenant.id, id);
  }

  @Post(':id/admission')
  submitAdmission(
    @CurrentTenant() tenant: any, 
    @Param('id') id: string, 
    @Body() dto: SubmitAdmissionDto
  ) {
    return this.studentService.submitAdmission(tenant.id, id, dto);
  }

  @Post(':id')
  update(
    @CurrentTenant() tenant: any,
    @Param('id') id: string,
    @Body() dto: any
  ) {
    return this.studentService.update(tenant.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.studentService.remove(tenant.id, id);
  }
}


