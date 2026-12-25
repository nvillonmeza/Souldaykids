import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import {
  CreateAttendanceDto,
  BulkAttendanceDto,
} from '../dto/create-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateAttendanceDto) {
    return this.prisma.attendance.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        courseId: dto.courseId,
        date: new Date(dto.date),
        status: dto.status as any,
        notes: dto.notes,
        arrivedAt: dto.arrivedAt,
      },
      include: {
        student: true,
        course: true,
      },
    });
  }

  async bulkCreate(tenantId: string, dto: BulkAttendanceDto) {
    // Delete existing records for this date and course
    await this.prisma.attendance.deleteMany({
      where: {
        tenantId,
        courseId: dto.courseId,
        date: new Date(dto.date),
      },
    });

    // Create all new records
    const records = dto.records.map((record) => ({
      tenantId,
      studentId: record.studentId,
      courseId: dto.courseId,
      date: new Date(dto.date),
      status: record.status as any,
      notes: record.notes,
      arrivedAt: record.arrivedAt,
    }));

    return this.prisma.attendance.createMany({
      data: records,
    });
  }

  async findByCourse(tenantId: string, courseId: string, date?: string) {
    const where: any = { tenantId, courseId };
    if (date) {
      where.date = new Date(date);
    }

    return this.prisma.attendance.findMany({
      where,
      include: {
        student: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async findByStudent(tenantId: string, studentId: string) {
    return this.prisma.attendance.findMany({
      where: {
        tenantId,
        studentId,
      },
      include: {
        course: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async getStudentStats(tenantId: string, studentId: string) {
    const records = await this.prisma.attendance.findMany({
      where: { tenantId, studentId },
    });

    const stats = {
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      excused: records.filter((r) => r.status === 'EXCUSED').length,
    };

    return {
      ...stats,
      attendanceRate:
        stats.total > 0
          ? (((stats.present + stats.excused) / stats.total) * 100).toFixed(1)
          : '0',
    };
  }
}
