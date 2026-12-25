import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { UserRole, UserStatus } from '@prisma/client';

@Injectable()
export class StudentService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateStudentDto) {
    const code = randomBytes(4).toString('hex').toUpperCase();

    // SoulDay Kids Logic: Create or Update Guardian/User
    const tempPassword = 'SoulDayKids2026!'; // Default for onboarding
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    return this.prisma.$transaction(async (tx) => {
      // 1. Ensure User exists for the Guardian
      let user = await tx.user.findUnique({
        where: { email: dto.guardianEmail }
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            email: dto.guardianEmail,
            fullName: `${dto.guardianFirstName} ${dto.guardianLastName}`,
            encryptedPassword: hashedPassword,
          }
        });
      }

      // 2. Ensure TenantUser relationship (Role: GUARDIAN)
      const existingTenantUser = await tx.tenantUser.findFirst({
        where: {
          tenantId,
          userId: user.id
        }
      });

      if (!existingTenantUser) {
        await tx.tenantUser.create({
          data: {
            tenantId,
            userId: user.id,
            role: UserRole.GUARDIAN,
            status: UserStatus.ACTIVE
          }
        });
      }

      // 3. Ensure Guardian record exists
      let guardian = await tx.guardian.findFirst({
        where: {
          tenantId,
          userId: user.id
        }
      });

      if (!guardian) {
        guardian = await tx.guardian.create({
          data: {
            tenantId,
            userId: user.id,
            identificationNumber: dto.guardianIdentification,
            phoneNumber: dto.guardianPhone,
          }
        });
      }

      // 4. Create Student
      const student = await tx.student.create({
        data: {
          tenantId,
          firstName: dto.firstName,
          lastName: dto.lastName,
          identification: dto.identification,
          enrollmentCode: code,
          dateOfBirth: new Date(dto.dateOfBirth),
          gender: dto.gender,
          address: dto.address,
        },
      });

      // 5. Link Student to Guardian
      await tx.studentGuardian.create({
        data: {
          tenantId,
          studentId: student.id,
          guardianId: guardian.id,
          relationship: 'REPRESENTANTE',
          isFinancialResponsible: true,
        }
      });

      return student;
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.student.findMany({
      where: { tenantId },
      include: {
        user: true,
        enrollments: {
          include: {
            course: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
