import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class WebAdminService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Citas Web ---
  async createAppointment(tenantId: string, data: any) {
    return this.prisma.webAppointment.create({
      data: {
        ...data,
        tenantId,
        date: new Date(data.date),
      },
    });
  }

  async findAllAppointments(tenantId: string) {
    return this.prisma.webAppointment.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateAppointmentStatus(id: string, status: string) {
    return this.prisma.webAppointment.update({
      where: { id },
      data: { status },
    });
  }

  // --- Mensajes de Contacto ---
  async createContactMessage(tenantId: string, data: any) {
    return this.prisma.webContactMessage.create({
      data: {
        ...data,
        tenantId,
      },
    });
  }

  async findAllContactMessages(tenantId: string) {
    return this.prisma.webContactMessage.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markMessageAsRead(id: string) {
    return this.prisma.webContactMessage.update({
      where: { id },
      data: { isRead: true },
    });
  }
}
