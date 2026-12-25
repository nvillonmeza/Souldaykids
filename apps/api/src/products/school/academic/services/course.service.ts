import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateCourseDto } from '../dto/create-course.dto';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) { }

  async create(tenantId: string, dto: CreateCourseDto) {
    return this.prisma.course.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.course.findMany({
      where: { tenantId },
      include: {
        academicPeriod: true,
        subject: true,
        evaluationConfig: true,
      },
    });
  }

  async update(tenantId: string, id: string, dto: any) {
    return this.prisma.course.update({
      where: { id, tenantId },
      data: dto,
    });
  }

  async remove(tenantId: string, id: string) {
    return this.prisma.course.delete({
      where: { id, tenantId },
    });
  }
}
