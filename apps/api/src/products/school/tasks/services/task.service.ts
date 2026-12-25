import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateTaskDto } from '../dto/create-task.dto';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateTaskDto) {
    return this.prisma.academicTask.create({
      data: {
        tenantId,
        courseSubjectId: dto.courseSubjectId,
        title: dto.title,
        description: dto.description,
        type: dto.type as any,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        attachmentUrl: dto.attachmentUrl,
      },
      include: {
        courseSubject: {
          include: {
            subject: true,
            course: true,
          },
        },
      },
    });
  }

  async findByCourseSubject(tenantId: string, courseSubjectId: string) {
    return this.prisma.academicTask.findMany({
      where: {
        tenantId,
        courseSubjectId,
      },
      include: {
        courseSubject: {
          include: { subject: true },
        },
        submissions: {
          include: {
            student: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.academicTask.findMany({
      where: { tenantId },
      include: {
        courseSubject: {
          include: {
            subject: true,
            course: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async delete(tenantId: string, taskId: string) {
    return this.prisma.academicTask.delete({
      where: {
        id: taskId,
        tenantId,
      },
    });
  }
}
