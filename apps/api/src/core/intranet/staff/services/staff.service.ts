import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import * as bcrypt from 'bcrypt';
import axios from 'axios';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, all: boolean = false) {
    const where: any = { tenantId };
    if (!all) {
      where.role = { notIn: ['GUARDIAN', 'STUDENT'] };
    }
    
    return (this.prisma as any).tenantUser.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            avatarUrl: true,
            createdAt: true,
            guardians: {
              where: { tenantId },
              select: {
                studentGuardians: {
                  select: {
                    relationship: true,
                    student: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        staffProfile: true, // Fetch the profile
      },
    });
  }

  async create(tenantId: string, data: any) {
    const normalizedEmail = (data.email || '').trim().toLowerCase();
    let user = await this.prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
    });

    if (user) {
      const existing = await (this.prisma as any).tenantUser.findFirst({
        where: { tenantId, userId: user.id },
      });
      if (existing) throw new ConflictException('Usuario ya pertenece a esta empresa');
    } else {
      const passwordToUse = data.password && data.password.trim() !== '' ? data.password.trim() : 'Soulday2026!';
      console.log(`[StaffService] Creando nuevo usuario: ${normalizedEmail} con password base.`);
      const hashedPassword = await bcrypt.hash(passwordToUse, 10);
      user = await this.prisma.user.create({
        data: {
          email: normalizedEmail,
          fullName: (data.fullName || '').trim(),
          encryptedPassword: hashedPassword,
        },
      });
    }

    // Save Staff Profile with HR-specific data
    const tenantUser = await (this.prisma as any).tenantUser.create({
      data: {
        tenantId,
        userId: user.id,
        role: data.role || 'TEACHER',
        status: 'ACTIVE',
      },
    });

    if (!['GUARDIAN', 'STUDENT'].includes(tenantUser.role)) {
      await (this.prisma as any).staffProfile.create({
        data: {
          tenantUserId: tenantUser.id,
          tenantId,
          identification: data.identification || null,
          phoneNumber: data.phone || null,
          address: data.address || null,
          salary: data.salary ? parseFloat(data.salary) : 0,
          entryDate: data.startDate ? new Date(data.startDate) : new Date(),
          contractType: data.contractType || 'INDEFINIDO',
        },
      });
    }

    return (this.prisma as any).tenantUser.findUnique({
        where: { id: tenantUser.id },
        include: { user: true, staffProfile: true }
    });
  }

  async update(id: string, tenantId: string, data: any) {
    const tenantUser = await (this.prisma as any).tenantUser.findUnique({ where: { id, tenantId } });
    if (!tenantUser) throw new Error('Usuario no encontrado');

    const updateData: any = {};
    if (data.role !== undefined) updateData.role = data.role;
    if (data.status !== undefined) updateData.status = data.status;

    const updated = Object.keys(updateData).length > 0
      ? await (this.prisma as any).tenantUser.update({
          where: { id, tenantId },
          data: updateData,
        })
      : tenantUser;

    if (data.password && data.password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(data.password.trim(), 10);
      await this.prisma.user.update({
        where: { id: tenantUser.userId },
        data: { encryptedPassword: hashedPassword }
      });
    }

    // Solo actualizar/crear StaffProfile si es personal interno (NO para GUARDIAN/STUDENT)
    const effectiveRole = updated.role || tenantUser.role;
    if (!['GUARDIAN', 'STUDENT'].includes(effectiveRole)) {
      await (this.prisma as any).staffProfile.upsert({
        where: { tenantUserId: id },
        update: {
          identification: data.identification,
          phoneNumber: data.phone,
          address: data.address,
          salary: data.salary ? parseFloat(data.salary) : undefined,
          entryDate: data.startDate ? new Date(data.startDate) : undefined,
          contractType: data.contractType,
        },
        create: {
          tenantUserId: id,
          tenantId,
          identification: data.identification,
          phoneNumber: data.phone,
          address: data.address,
          salary: data.salary ? parseFloat(data.salary) : 0,
          entryDate: data.startDate ? new Date(data.startDate) : new Date(),
          contractType: data.contractType || 'INDEFINIDO',
        }
      });
    }

    return updated;
  }

  async delete(id: string, tenantId: string) {
    return (this.prisma as any).tenantUser.delete({
      where: { id, tenantId },
    });
  }

  async logAttendance(tenantId: string, tenantUserId: string, status: string, notes?: string) {
    return (this.prisma as any).staffAttendance.create({
      data: {
        tenantId,
        tenantUserId,
        status,
        checkIn: new Date(),
        notes,
      },
    });
  }

  async getAttendanceToday(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return (this.prisma as any).staffAttendance.findMany({
      where: {
        tenantId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        tenantUser: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async getLogs(tenantId: string) {
    return (this.prisma as any).loginLog.findMany({
      where: { tenantId },
      include: {
        user: {
          select: { fullName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
