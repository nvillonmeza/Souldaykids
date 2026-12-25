import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import * as QRCode from 'qrcode';
import { PrismaService } from '../../database/prisma.service';
import { QueueService } from '../../common/services/queue.service';
import {
  CreateAttendanceDto,
  BulkAttendanceDto,
} from '../dto/create-attendance.dto';

export interface QrCheckInput {
  studentId: string;
  action: 'CHECK_IN' | 'CHECK_OUT';
  actorName: string;
  actorRelationship?: string;
  actorIdentification?: string;
  notes?: string;
}

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private queueService: QueueService,
  ) {}

  private signStudentQr(tenantId: string, studentId: string): string {
    const secret = process.env.JWT_SECRET || 'soulday-jwt-strong-secret-2026';
    const sig = createHmac('sha256', secret)
      .update(`${tenantId}:${studentId}`)
      .digest('hex')
      .slice(0, 16);
    return `SOULDAY-QR:${studentId}:${sig}`;
  }

  private verifySignedQr(tenantId: string, qrCode: string): string {
    const trimmed = (qrCode || '').trim();
    const parts = trimmed.split(':');
    if (parts.length !== 3 || parts[0] !== 'SOULDAY-QR') {
      throw new BadRequestException('Código QR inválido. Asegúrate de escanear un carnet SoulDay Kids.');
    }
    const [, studentId, providedSig] = parts;
    const expected = this.signStudentQr(tenantId, studentId).split(':')[2];
    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new BadRequestException('Firma de seguridad del código QR no válida.');
    }
    return studentId;
  }

  private getEcuadorDateStartAndTime(): { dateOnly: Date; timeText: string } {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Guayaquil',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const ymd = formatter.format(now); // YYYY-MM-DD
    const timeText = new Intl.DateTimeFormat('es-EC', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
    return { dateOnly: new Date(`${ymd}T00:00:00.000Z`), timeText };
  }

  private async loadStudentGateProfile(tenantId: string, studentId: string) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, tenantId },
      include: {
        enrollments: {
          where: { status: 'ENROLLED' },
          include: { course: true },
          take: 1,
        },
        studentGuardians: {
          include: {
            guardian: {
              include: {
                user: { select: { id: true, fullName: true, email: true } },
              },
            },
          },
        },
        authorizedPickups: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
        },
        admission: {
          select: {
            studentPhotoUrl: true,
            fatherFullName: true,
            fatherIdentification: true,
            fatherCellPhone: true,
            motherFullName: true,
            motherIdentification: true,
            motherCellPhone: true,
            repFullName: true,
            repIdentification: true,
            repCellPhone: true,
            repRelation: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Estudiante no encontrado en esta institución.');
    }

    const authorizedAdults: Array<{
      id: string;
      source: 'GUARDIAN' | 'AUTHORIZED_PICKUP';
      fullName: string;
      relationship: string;
      identification: string;
      phone: string;
      photoUrl: string | null;
      email?: string | null;
    }> = [];

    for (const sg of student.studentGuardians || []) {
      const g = sg.guardian;
      if (!g) continue;
      authorizedAdults.push({
        id: `guardian-${g.id}`,
        source: 'GUARDIAN',
        fullName: g.user?.fullName || sg.relationship || 'Representante',
        relationship: sg.relationship || 'REPRESENTANTE',
        identification: g.identificationNumber || 'N/A',
        phone: g.phoneNumber || g.conventionalPhone || 'N/A',
        photoUrl: null,
        email: g.user?.email || null,
      });
    }

    for (const ap of student.authorizedPickups || []) {
      authorizedAdults.push({
        id: ap.id,
        source: 'AUTHORIZED_PICKUP',
        fullName: `${ap.firstName} ${ap.lastName}`.trim(),
        relationship: ap.relationship,
        identification: ap.identification,
        phone: ap.phone,
        photoUrl: ap.photoUrl || null,
      });
    }

    const { dateOnly } = this.getEcuadorDateStartAndTime();
    const todayAttendance = await this.prisma.attendance.findUnique({
      where: {
        studentId_date: { studentId: student.id, date: dateOnly },
      },
    });

    return {
      student: {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        fullName: `${student.firstName} ${student.lastName}`.trim(),
        identification: student.identification,
        photoUrl: student.photoUrl || student.admission?.studentPhotoUrl || null,
        courseId: student.enrollments?.[0]?.courseId || null,
        courseName: student.enrollments?.[0]?.course?.name || 'Sin aula asignada',
      },
      todayAttendance,
      authorizedAdults,
      guardianEmails: (student.studentGuardians || [])
        .map((sg) => ({
          email: sg.guardian?.user?.email || '',
          fullName: sg.guardian?.user?.fullName || 'Representante',
        }))
        .filter((x) => x.email && x.email.includes('@')),
    };
  }

  async getQrBadge(tenantId: string, studentId: string) {
    const profile = await this.loadStudentGateProfile(tenantId, studentId);
    const qrPayload = this.signStudentQr(tenantId, studentId);
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' },
    });

    return {
      qrPayload,
      qrDataUrl,
      student: profile.student,
      authorizedAdults: profile.authorizedAdults,
      todayAttendance: profile.todayAttendance,
    };
  }

  async verifyQr(tenantId: string, body: { qrCode?: string; studentId?: string }) {
    let targetStudentId = body.studentId?.trim();
    if (body.qrCode?.trim()) {
      targetStudentId = this.verifySignedQr(tenantId, body.qrCode);
    }
    if (!targetStudentId) {
      throw new BadRequestException('Debes escanear un código QR o seleccionar un alumno.');
    }
    const profile = await this.loadStudentGateProfile(tenantId, targetStudentId);
    return {
      verified: true,
      qrPayload: this.signStudentQr(tenantId, targetStudentId),
      student: profile.student,
      todayAttendance: profile.todayAttendance,
      authorizedAdults: profile.authorizedAdults,
    };
  }

  async recordQrCheck(
    tenantId: string,
    staffUserId: string,
    dto: QrCheckInput,
  ) {
    if (!dto.studentId || !dto.action || !dto.actorName?.trim()) {
      throw new BadRequestException('Faltan datos requeridos (studentId, action, actorName).');
    }

    const profile = await this.loadStudentGateProfile(tenantId, dto.studentId);
    const { dateOnly, timeText } = this.getEcuadorDateStartAndTime();
    const staffUser = await this.prisma.user.findUnique({
      where: { id: staffUserId },
      select: { fullName: true, email: true },
    });
    const verifiedByName = staffUser?.fullName || staffUser?.email || 'Equipo SoulDay';

    // 1. Registrar o actualizar asistencia del día (si el estudiante tiene aula asignada)
    let attendanceRecord: any = null;
    if (profile.student.courseId) {
      const existing = profile.todayAttendance;
      const noteLine =
        dto.action === 'CHECK_IN'
          ? `[INGRESO QR ${timeText}] Entregado por: ${dto.actorName} (${dto.actorRelationship || 'Autorizado'})`
          : `[RETIRO QR ${timeText}] Retirado por: ${dto.actorName} (${dto.actorRelationship || 'Autorizado'})`;
      const combinedNotes = [existing?.notes, noteLine, dto.notes?.trim()]
        .filter(Boolean)
        .join(' | ');

      attendanceRecord = await this.prisma.attendance.upsert({
        where: {
          studentId_date: { studentId: dto.studentId, date: dateOnly },
        },
        create: {
          tenantId,
          studentId: dto.studentId,
          courseId: profile.student.courseId,
          date: dateOnly,
          status: 'PRESENT',
          arrivedAt: dto.action === 'CHECK_IN' ? timeText : undefined,
          notes: combinedNotes,
        },
        update: {
          status: 'PRESENT',
          ...(dto.action === 'CHECK_IN' && !existing?.arrivedAt ? { arrivedAt: timeText } : {}),
          notes: combinedNotes,
        },
      });
    }

    // 2. Registrar evento en daily_logs (visible en línea de tiempo de bitácora)
    const dailyLog = await this.prisma.dailyLog.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        staffId: staffUserId,
        date: new Date(),
        type: dto.action === 'CHECK_IN' ? 'ENTRY' : 'EXIT',
        details: {
          qrGateEvent: true,
          action: dto.action,
          timeText,
          actorName: dto.actorName.trim(),
          actorRelationship: dto.actorRelationship || 'AUTORIZADO',
          actorIdentification: dto.actorIdentification || null,
          verifiedByName,
          notes:
            dto.notes?.trim() ||
            (dto.action === 'CHECK_IN'
              ? `Ingreso verificado por QR (${timeText}) — Entregado por ${dto.actorName.trim()}`
              : `Retiro verificado por QR (${timeText}) — Retirado por ${dto.actorName.trim()}`),
        },
      },
    });

    // 3. Encolar alerta instantánea de seguridad por correo (BullMQ)
    for (const g of profile.guardianEmails) {
      this.queueService
        .enqueueQrGateAlert({
          to: g.email,
          parentName: g.fullName,
          studentName: profile.student.fullName,
          action: dto.action,
          actorName: dto.actorName.trim(),
          actorRelationship: dto.actorRelationship || 'AUTORIZADO',
          actorIdentification: dto.actorIdentification,
          verifiedByName,
          timeText,
          notes: dto.notes?.trim(),
        })
        .catch(() => {});
    }

    return {
      success: true,
      action: dto.action,
      timeText,
      student: profile.student,
      attendance: attendanceRecord,
      dailyLogId: dailyLog.id,
      notifiedGuardians: profile.guardianEmails.length,
    };
  }

  async getTodayQrLogs(tenantId: string) {
    const { dateOnly } = this.getEcuadorDateStartAndTime();
    const startOfDay = new Date(dateOnly.getTime() - 5 * 60 * 60 * 1000); // Ecuador UTC-5

    const logs = await this.prisma.dailyLog.findMany({
      where: {
        tenantId,
        type: { in: ['ENTRY', 'EXIT'] },
        date: { gte: startOfDay },
      },
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { date: 'desc' },
      take: 100,
    });

    return logs
      .filter((l: any) => l.details && l.details.qrGateEvent === true)
      .map((l: any) => ({
        id: l.id,
        date: l.date,
        studentId: l.studentId,
        studentName: `${l.student?.firstName || ''} ${l.student?.lastName || ''}`.trim(),
        action: l.details.action,
        timeText: l.details.timeText,
        actorName: l.details.actorName,
        actorRelationship: l.details.actorRelationship,
        actorIdentification: l.details.actorIdentification,
        verifiedByName: l.details.verifiedByName,
        notes: l.details.notes,
      }));
  }

  async create(tenantId: string, dto: CreateAttendanceDto) {
    return this.prisma.attendance.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        courseId: dto.courseId,
        date: new Date(dto.date),
        status: dto.status as any,
        notes: dto.notes,
        arrivedAt: dto.arrivedAt,
      },
      include: {
        student: true,
        course: true,
      },
    });
  }

  async bulkCreate(tenantId: string, dto: BulkAttendanceDto) {
    await this.prisma.attendance.deleteMany({
      where: {
        tenantId,
        courseId: dto.courseId,
        date: new Date(dto.date),
      },
    });

    const records = dto.records.map((record) => ({
      tenantId,
      studentId: record.studentId,
      courseId: dto.courseId,
      date: new Date(dto.date),
      status: record.status as any,
      notes: record.notes,
      arrivedAt: record.arrivedAt,
    }));

    return this.prisma.attendance.createMany({
      data: records,
    });
  }

  async findByCourse(tenantId: string, courseId: string, date?: string) {
    const where: any = { tenantId, courseId };
    if (date) {
      where.date = new Date(date);
    }

    return this.prisma.attendance.findMany({
      where,
      include: {
        student: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async findByStudent(tenantId: string, studentId: string) {
    return this.prisma.attendance.findMany({
      where: {
        tenantId,
        studentId,
      },
      include: {
        course: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async getStudentStats(tenantId: string, studentId: string) {
    const records = await this.prisma.attendance.findMany({
      where: { tenantId, studentId },
    });

    const stats = {
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      excused: records.filter((r) => r.status === 'EXCUSED').length,
    };

    return {
      ...stats,
      attendanceRate:
        stats.total > 0
          ? (((stats.present + stats.excused) / stats.total) * 100).toFixed(1)
          : '0',
    };
  }
}
