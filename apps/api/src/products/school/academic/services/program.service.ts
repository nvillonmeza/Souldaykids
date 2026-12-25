import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateProgramDto } from '../dto/create-program.dto';

@Injectable()
export class ProgramService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateProgramDto) {
    return this.prisma.program.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.program.findMany({
      where: { tenantId },
    });
  }
}
