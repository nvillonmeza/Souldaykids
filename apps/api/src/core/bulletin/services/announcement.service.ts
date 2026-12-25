import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AnnouncementService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, authorId: string, data: any) {
    return this.prisma.announcement.create({
      data: {
        ...data,
        tenantId,
        authorId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.announcement.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async remove(id: string, tenantId: string) {
    return this.prisma.announcement.delete({
      where: { id, tenantId },
    });
  }
}
