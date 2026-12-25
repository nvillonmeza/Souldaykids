import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { MediaStorageService } from '../../common/services/media-storage.service';

@Injectable()
export class StudentSafetyService {
  constructor(
    private prisma: PrismaService,
    private mediaStorage: MediaStorageService,
  ) {}

  // AUTHORIZED PICKUPS
  async getAuthorizedPickups(tenantId: string, studentId: string) {
    return this.prisma.authorizedPickup.findMany({
      where: {
        tenantId,
        studentId,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addAuthorizedPickup(tenantId: string, studentId: string, data: any) {
    const persistedPhoto = data?.photoUrl
      ? await this.mediaStorage.saveBase64Image(tenantId, 'admissions', data.photoUrl)
      : null;

    return this.prisma.authorizedPickup.create({
      data: {
        firstName: (data.firstName || '').trim(),
        lastName: (data.lastName || '').trim(),
        identification: (data.identification || '').trim(),
        relationship: (data.relationship || 'AUTORIZADO').trim(),
        phone: (data.phone || '').trim(),
        photoUrl: persistedPhoto,
        tenantId,
        studentId,
      },
    });
  }

  async removeAuthorizedPickup(tenantId: string, id: string) {
    return this.prisma.authorizedPickup.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }

  // INCIDENTS
  async getStudentIncidents(tenantId: string, studentId: string) {
    return this.prisma.studentIncident.findMany({
      where: {
        tenantId,
        studentId,
      },
      orderBy: { date: 'desc' },
      take: 20,
    });
  }

  async reportIncident(
    tenantId: string,
    studentId: string,
    reporterId: string,
    data: any,
  ) {
    return this.prisma.studentIncident.create({
      data: {
        ...data,
        tenantId,
        studentId,
        reportedBy: reporterId,
      },
    });
  }

  // MEDICAL (Enhanced)
  async updateMedicalRecord(tenantId: string, studentId: string, data: any) {
    return this.prisma.medicalRecord.upsert({
      where: { studentId },
      create: {
        tenantId,
        studentId,
        ...data,
      },
      update: data,
    });
  }

  async getMedicalRecord(tenantId: string, studentId: string) {
    return this.prisma.medicalRecord.findUnique({
      where: { studentId },
    });
  }
}
