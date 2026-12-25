import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateCourseSubjectDto } from '../dto/create-course-subject.dto';

@Injectable()
export class CourseSubjectService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateCourseSubjectDto) {
    return this.prisma.courseSubject.create({
      data: {
        tenantId,
        courseId: dto.courseId,
        subjectId: dto.subjectId,
        teacherId: dto.teacherId as any,
      },
    });
  }

  async findAll(tenantId: string, courseId?: string) {
    return this.prisma.courseSubject.findMany({
      where: {
        tenantId,
        ...(courseId ? { courseId } : {}),
      },
      include: {
        subject: true,
        teacher: {
          include: { user: true },
        },
      },
    });
  }
}
