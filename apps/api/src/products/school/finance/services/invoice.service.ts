import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class InvoiceService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateInvoiceDto) {
    return this.prisma.invoice.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        concept: dto.concept,
        amount: dto.amount,
        status: InvoiceStatus.PENDING,
        dueDate: new Date(dto.dueDate),
      },
    });
  }

  async findByStudent(tenantId: string, studentId: string) {
    return this.prisma.invoice.findMany({
      where: { tenantId, studentId },
      include: { payments: true },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.invoice.findMany({
      where: { tenantId },
      include: { student: true },
    });
  }
}
