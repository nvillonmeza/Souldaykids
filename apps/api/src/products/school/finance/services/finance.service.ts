import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { InvoiceStatus, PaymentMethod, PaymentStatus } from '@prisma/client';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async getStudentInvoices(tenantId: string, studentId: string) {
    return this.prisma.invoice.findMany({
      where: { tenantId, studentId },
      include: { payments: true },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getGuardianInvoices(tenantId: string, userId: string, role: string) {
    let where: any = { tenantId };
    if (role === 'GUARDIAN') {
      where.student = {
        studentGuardians: {
          some: {
            guardian: { userId }
          }
        }
      };
    }
    return this.prisma.invoice.findMany({
      where,
      include: { payments: true, student: { select: { firstName: true, lastName: true } } },
      orderBy: { dueDate: 'asc' },
    });
  }

  async verifyGuardianAccess(userId: string, studentId: string, tenantId: string) {
    const guardian = await this.prisma.guardian.findFirst({
        where: { userId, tenantId }
    });

    if (!guardian) {
        throw new Error('Access denied: Guardian not found');
    }

    const link = await this.prisma.studentGuardian.findFirst({
        where: { guardianId: guardian.id, studentId, tenantId }
    });

    if (!link) {
        throw new Error('Access denied: Student not linked to this guardian');
    }
  }

  async createInvoice(tenantId: string, data: any) {
    return this.prisma.invoice.create({
      data: {
        tenantId,
        studentId: data.studentId,
        concept: data.concept,
        amount: parseFloat(data.amount),
        dueDate: new Date(data.dueDate),
        status: InvoiceStatus.PENDING,
      },
    });
  }

  async registerPayment(
    tenantId: string,
    invoiceId: string,
    data: any,
    proofUrl?: string,
  ) {
    return this.prisma.payment.create({
      data: {
        tenantId,
        invoiceId,
        amount: parseFloat(data.amount),
        method: data.method as PaymentMethod,
        reference: data.reference,
        proofUrl: data.proofUrl || proofUrl,
        status: PaymentStatus.PENDING_REVIEW,
      },
    });
  }

  async verifyPayment(
    tenantId: string,
    paymentId: string,
    status: 'APPROVED' | 'REJECTED',
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { invoice: true },
    });

    if (!payment || payment.tenantId !== tenantId) {
      throw new Error('Payment not found');
    }

    const updatedPayment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: status as PaymentStatus },
    });

    if (status === 'APPROVED') {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: { status: InvoiceStatus.PAID },
      });
    }

    return updatedPayment;
  }
}
