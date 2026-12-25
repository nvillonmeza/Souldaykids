import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateGradeDto } from '../dto/create-grade.dto';

@Injectable()
export class GradeService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateGradeDto) {
    // Ideally verify enrollment belongs to tenant, etc.
    return this.prisma.grade.create({
      data: {
        tenantId,
        enrollmentId: dto.enrollmentId,
        courseSubjectId: dto.courseSubjectId,
        term: dto.term,
        score: dto.score,
        comments: dto.comments,
      },
    });
  }

  async findByCourseSubject(
    tenantId: string,
    courseSubjectId: string,
    term?: string,
  ) {
    return this.prisma.grade.findMany({
      where: {
        tenantId,
        courseSubjectId,
        ...(term ? { term } : {}),
      },
      include: {
        enrollment: {
          include: { student: true },
        },
      },
    });
  }
  async findByStudent(tenantId: string, studentId?: string) {
    return this.prisma.grade.findMany({
      where: {
        tenantId,
        enrollment: {
          studentId: studentId, // In production, get this from user context
        },
      },
      include: {
        courseSubject: {
          include: { subject: true },
        },
      },
    });
  }
}
