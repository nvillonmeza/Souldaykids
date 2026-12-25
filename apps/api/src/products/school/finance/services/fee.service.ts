import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateFeeDto } from '../dto/create-fee.dto';

@Injectable()
export class FeeService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateFeeDto) {
    return this.prisma.fee.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.fee.findMany({
      where: { tenantId },
    });
  }
}
