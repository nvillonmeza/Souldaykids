import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { MediaStorageService } from '@core/common/services/media-storage.service';
import { CreateDailyLogDto } from '../dto/create-daily-log.dto';

@Injectable()
export class DailyLogService {
  constructor(
    private prisma: PrismaService,
    private mediaStorage: MediaStorageService,
  ) {}

  // ─── Upload de media (foto o video) ────────────────────────────────────────
  async uploadMedia(tenantId: string, file: Express.Multer.File): Promise<{ url: string }> {
    const stored = await this.mediaStorage.saveUploadedFile(tenantId, 'daily-logs', file);
    return { url: stored.url };
  }

  // ─── Crear registro ─────────────────────────────────────────────────────────
  async create(tenantId: string, staffId: string, dto: CreateDailyLogDto) {
    return this.prisma.dailyLog.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        date: new Date(dto.date),
        type: dto.type as any,
        staffId,
        details: dto.details,
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  // ─── Listar todos (con filtro guardian) ────────────────────────────────────
  async findAll(tenantId: string, userId: string, role: string) {
    let where: any = { tenantId };

    if (role === 'GUARDIAN') {
      where.student = {
        studentGuardians: {
          some: {
            guardian: { userId },
          },
        },
      };
    }

    return this.prisma.dailyLog.findMany({
      where,
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { date: 'desc' },
      take: 50,
    });
  }

  // ─── Por alumno ────────────────────────────────────────────────────────────
  async findByStudent(tenantId: string, studentId: string, date?: string) {
    const where: any = { tenantId, studentId };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.date = { gte: startOfDay, lte: endOfDay };
    }

    return this.prisma.dailyLog.findMany({
      where,
      include: {
        student: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  // ─── Por fecha ────────────────────────────────────────────────────────────
  async findByDate(tenantId: string, date: string) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.dailyLog.findMany({
      where: {
        tenantId,
        date: { gte: startOfDay, lte: endOfDay },
      },
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: [{ date: 'desc' }, { studentId: 'asc' }],
    });
  }

  // ─── Eliminar ──────────────────────────────────────────────────────────────
  async remove(tenantId: string, id: string) {
    return this.prisma.dailyLog.deleteMany({
      where: { id, tenantId },
    });
  }
}
