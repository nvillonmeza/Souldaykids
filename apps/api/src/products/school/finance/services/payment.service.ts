import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { RecordPaymentDto } from '../dto/record-payment.dto';
import { PaymentStatus, InvoiceStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
  constructor(private prisma: PrismaService) {}

  async recordPayment(tenantId: string, dto: RecordPaymentDto) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: dto.invoiceId },
      include: { payments: true },
    });

    if (!invoice || invoice.tenantId !== tenantId) {
      throw new BadRequestException('Factura no encontrada');
    }

    const paidAmount = invoice.payments.reduce((acc, p) => acc + p.amount, 0);
    const remaining = Math.max(invoice.amount - paidAmount, 0);
    if (remaining <= 0) {
      throw new BadRequestException('La factura ya está pagada');
    }
    if (dto.amount <= 0 || dto.amount > remaining) {
      throw new BadRequestException('Monto de pago inválido');
    }

    // Create payment record
    const payment = await this.prisma.payment.create({
      data: {
        tenantId,
        invoiceId: dto.invoiceId,
        amount: dto.amount,
        method: dto.method,
        proofUrl: dto.proofUrl,
        reference: dto.reference,
        status: PaymentStatus.APPROVED, // For now, auto-approve
      },
    });

    // Update invoice status
    const newBalance = remaining - dto.amount;
    const newStatus =
      newBalance <= 0 ? InvoiceStatus.PAID : InvoiceStatus.PENDING;

    await this.prisma.invoice.update({
      where: { id: dto.invoiceId },
      data: {
        status: newStatus,
      },
    });

    return payment;
  }

  async findAll(tenantId: string) {
    return this.prisma.payment.findMany({
      where: { tenantId },
      include: { invoice: { include: { student: true } } },
    });
  }
}
