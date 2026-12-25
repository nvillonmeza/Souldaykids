import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateAcademicPeriodDto } from '../dto/create-period.dto';

@Injectable()
export class AcademicPeriodService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateAcademicPeriodDto) {
    return this.prisma.academicPeriod.create({
      data: {
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.academicPeriod.findMany({
      where: { tenantId },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    return this.prisma.academicPeriod.findFirst({
      where: { id, tenantId },
    });
  }
}
