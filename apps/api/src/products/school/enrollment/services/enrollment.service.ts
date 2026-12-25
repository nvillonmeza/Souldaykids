import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { TransactionalMailService } from '@core/common/services/transactional-mail.service';
import { CreateEnrollmentDto } from '../dto/create-enrollment.dto';
import { EnrollmentStatus, UserRole, UserStatus } from '@prisma/client';

@Injectable()
export class EnrollmentService {
  constructor(
    private prisma: PrismaService,
    private mailService: TransactionalMailService,
  ) {}

  async enroll(tenantId: string, dto: CreateEnrollmentDto) {
    // Check if already enrolled in this course
    const existing = await this.prisma.enrollment.findFirst({
      where: {
        tenantId,
        studentId: dto.studentId,
        courseId: dto.courseId,
        status: EnrollmentStatus.ENROLLED,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'El estudiante ya está matriculado en este curso.',
      );
    }

    const enrollment = await this.prisma.enrollment.create({
      data: {
        tenantId,
        studentId: dto.studentId,
        courseId: dto.courseId,
        status: EnrollmentStatus.ENROLLED,
      },
      include: {
        student: {
          include: {
            studentGuardians: {
              include: {
                guardian: {
                  include: {
                    user: {
                      select: { id: true, email: true, fullName: true },
                    },
                  },
                },
              },
            },
          },
        },
        course: true,
      },
    });

    // Asegurar que todos los representantes vinculados tengan TenantUser ACTIVE
    const guardianUsers = enrollment.student?.studentGuardians || [];
    for (const sg of guardianUsers) {
      const userId = sg.guardian?.user?.id;
      if (!userId) continue;

      const tu = await this.prisma.tenantUser.findFirst({
        where: { tenantId, userId },
      });

      if (!tu) {
        await this.prisma.tenantUser.create({
          data: {
            tenantId,
            userId,
            role: UserRole.GUARDIAN,
            status: UserStatus.ACTIVE,
          },
        });
      } else if (tu.status !== UserStatus.ACTIVE) {
        await this.prisma.tenantUser.update({
          where: { id: tu.id },
          data: { status: UserStatus.ACTIVE },
        });
      }

      // Enviar correo de bienvenida de forma asíncrona (no bloquea la matrícula si SMTP falla o no está activo)
      const parentEmail = sg.guardian?.user?.email;
      if (parentEmail) {
        const studentName = [
          enrollment.student?.firstName,
          enrollment.student?.lastName,
        ]
          .filter(Boolean)
          .join(' ')
          .trim();
        this.mailService
          .sendEnrollmentWelcomeEmail({
            to: parentEmail,
            parentName: sg.guardian?.user?.fullName || 'Representante',
            studentName: studentName || 'tu pequeño/a',
            courseName: enrollment.course?.name || 'SoulDay Kids',
          })
          .catch(() => {});
      }
    }

    return enrollment;
  }

  async findAll(tenantId: string) {
    return this.prisma.enrollment.findMany({
      where: { tenantId },
      include: {
        student: {
          include: {
            studentGuardians: {
              include: {
                guardian: {
                  include: {
                    user: {
                      select: { id: true, email: true, fullName: true },
                    },
                  },
                },
              },
            },
          },
        },
        course: true,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { id, tenantId },
    });
    if (!enrollment) {
      throw new BadRequestException('Matrícula no encontrada.');
    }
    await this.prisma.grade.deleteMany({
      where: { enrollmentId: id, tenantId },
    });
    return this.prisma.enrollment.delete({
      where: { id },
    });
  }
}
