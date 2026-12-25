import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateEvaluationConfigDto } from '../dto/create-evaluation-config.dto';

@Injectable()
export class EvaluationConfigService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateEvaluationConfigDto) {
    return this.prisma.evaluationConfig.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.evaluationConfig.findMany({
      where: { tenantId },
    });
  }
}
