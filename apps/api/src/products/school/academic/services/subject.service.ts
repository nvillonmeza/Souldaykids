import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateSubjectDto } from '../dto/create-subject.dto';

@Injectable()
export class SubjectService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateSubjectDto) {
    return this.prisma.subject.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.subject.findMany({
      where: { tenantId },
      include: { program: true },
    });
  }
}
