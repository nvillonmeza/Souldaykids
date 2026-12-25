import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';

@Injectable()
export class CalendarService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.calendarEvent.findMany({
      where: { tenantId },
      orderBy: { date: 'asc' },
    });
  }

  async create(tenantId: string, data: any) {
    return this.prisma.calendarEvent.create({
      data: {
        ...data,
        tenantId,
        date: new Date(data.date),
      },
    });
  }

  async delete(tenantId: string, id: string) {
    return this.prisma.calendarEvent.deleteMany({
      where: { id, tenantId },
    });
  }
}
