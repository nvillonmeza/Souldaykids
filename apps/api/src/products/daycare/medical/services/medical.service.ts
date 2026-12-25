import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { UpdateMedicalRecordDto } from '../dto/update-medical-record.dto';

@Injectable()
export class MedicalService {
  constructor(private prisma: PrismaService) {}

  async getByStudent(tenantId: string, studentId: string) {
    return this.prisma.medicalRecord.findUnique({
      where: {
        studentId,
      },
    });
  }

  async upsert(
    tenantId: string,
    studentId: string,
    dto: UpdateMedicalRecordDto,
  ) {
    // Verify tenant
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, tenantId },
      include: { medicalRecord: true },
    });

    if (!student) {
      throw new Error('Student not found or access denied.');
    }

    if (student.medicalRecord) {
      return this.prisma.medicalRecord.update({
        where: { studentId },
        data: dto,
      });
    } else {
      return this.prisma.medicalRecord.create({
        data: {
          tenantId,
          studentId,
          ...dto,
        },
      });
    }
  }
}
