import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { MediaStorageService } from '@core/common/services/media-storage.service';
import { CreateStudentDto } from '../dto/create-student.dto';
import { randomBytes } from 'crypto';
import { UpdateAdmissionFichaDto } from '../dto/update-admission-ficha.dto';
import * as bcrypt from 'bcrypt';
import { UserRole, UserStatus } from '@prisma/client';
import axios from 'axios';

@Injectable()
export class StudentService {
  constructor(
    private prisma: PrismaService,
    private mediaStorage: MediaStorageService,
  ) {}

  async create(tenantId: string, dto: CreateStudentDto) {
    const code = randomBytes(4).toString('hex').toUpperCase();

    const student = await this.prisma.$transaction(async (tx) => {
      // 1. Asegurar el Guardián Principal (que viene en el DTO de creación rápida)
      const guardianId = await this.ensureGuardianUser(tx, tenantId, {
        email: dto.guardianEmail,
        fullName: `${dto.guardianFirstName} ${dto.guardianLastName}`,
        identification: dto.guardianIdentification,
        phone: dto.guardianPhone,
      });

      // 2. Crear Estudiante
      const newStudent = await tx.student.create({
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

      // 3. Vincular Estudiante a este Guardián
      await tx.studentGuardian.create({
        data: {
          tenantId,
          studentId: newStudent.id,
          guardianId,
          relationship: 'REPRESENTANTE',
          isFinancialResponsible: true,
        }
      });

      // 4. Crear Ficha Médica (Nuevo: Para que aparezca en Bienestar Infantil)
      await tx.medicalRecord.create({
        data: {
          studentId: newStudent.id,
          tenantId: tenantId,
          bloodType: 'N/A',
          allergies: 'Ninguna registrada',
        }
      });

      return newStudent;
    });

    return student;
  }

  // MÉDOTO CENTRALIZADO PARA GARANTIZAR QUE UN PADRE TENGA ACCESO
  private async ensureGuardianUser(tx: any, tenantId: string, data: {
    email: string,
    fullName: string,
    identification: string,
    phone?: string,
    relationship?: string
  }) {
    const normalizedEmail = (data.email || '').trim().toLowerCase();
    // Ignorar valores vacíos o no válidos como "No aplica"
    if (!normalizedEmail || !normalizedEmail.includes('@')) return null;

    // 1. Buscar o Crear Usuario Global (insensible a mayúsculas)
    let user = await tx.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } }
    });

    if (!user) {
      const passwordToUse = 'Soulday2026!';
      console.log(`[StudentService] Creando nuevo usuario guardián: ${normalizedEmail} con password base.`);
      const hashedPassword = await bcrypt.hash(passwordToUse, 10);
      user = await tx.user.create({
        data: {
          email: normalizedEmail,
          fullName: (data.fullName || 'Representante').trim(),
          encryptedPassword: hashedPassword,
        },
      });
    }

    // 2. Asegurar Rol ACTIVE en la Institución
    const existingTenantUser = await tx.tenantUser.findFirst({
      where: { tenantId, userId: user.id }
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
    } else if (existingTenantUser.status !== UserStatus.ACTIVE) {
      await tx.tenantUser.update({
        where: { id: existingTenantUser.id },
        data: { status: UserStatus.ACTIVE }
      });
    }

    // 3. Asegurar Perfil de Guardián
    let guardian = await tx.guardian.findFirst({
      where: { tenantId, userId: user.id }
    });

    if (!guardian) {
      guardian = await tx.guardian.create({
        data: {
          tenantId,
          userId: user.id,
          identificationNumber: data.identification,
          phoneNumber: data.phone,
        }
      });
    }

    return guardian.id;
  }

  async findAll(tenantId: string, userId?: string, role?: string) {
    // Logic remains the same (truncated here for target content)
    if (role === 'ADMIN' || role === 'OWNER' || !role) {
      return this.prisma.student.findMany({
        where: { tenantId },
        include: {
          studentGuardians: {
              include: { guardian: { include: { user: true } } }
          },
          enrollments: {
            include: {
              course: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    }

    if (role === 'TEACHER') {
        // En modo Guardería, un profesor/educador ve a los niños de los cursos donde es responsable
        // o donde tiene alguna materia asignada.
        return this.prisma.student.findMany({
            where: {
                tenantId,
                enrollments: {
                    some: {
                        course: {
                            OR: [
                                { responsibleTeacher: userId }, // Vínculo directo por aula (Guardería)
                                {
                                    courseSubjects: {
                                        some: {
                                            teacher: { userId: userId }
                                        }
                                    }
                                }
                            ]
                        }
                    }
                }
            },
            include: {
                studentGuardians: {
                    include: { guardian: { include: { user: true } } }
                },
                enrollments: {
                  include: {
                    course: true
                  }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    return [];
  }

  async findOne(tenantId: string, id: string) {
    return this.prisma.student.findUnique({
      where: { id, tenantId },
      include: {
        studentGuardians: { include: { guardian: { include: { user: true } } } },
        enrollments: { include: { course: true } },
        admission: true,
        medicalRecord: true
      }
    });
  }

  async update(tenantId: string, id: string, dto: any) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Actualizar Datos Básicos
      const student = await tx.student.update({
        where: { id, tenantId },
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          identification: dto.identification,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
          address: dto.address,
          placeOfBirth: dto.placeOfBirth,
          gender: dto.gender,
        }
      });

      // 2. Actualizar o Crear Ficha Médica (Consolidación)
      const existingMedical = await tx.medicalRecord.findUnique({
        where: { studentId: id }
      });

      if (existingMedical) {
        await tx.medicalRecord.update({
          where: { id: existingMedical.id },
          data: {
            bloodType: dto.bloodType,
            allergies: dto.allergies,
          }
        });
      } else {
        await tx.medicalRecord.create({
          data: {
            studentId: id,
            tenantId,
            bloodType: dto.bloodType || 'S/N',
            allergies: dto.allergies || 'Ninguna registrada',
          }
        });
      }

      // 3. Actualizar Datos de los Padres (si se envían)
      if (dto.fatherPhone || dto.fatherEmail) {
        const fatherRel = await tx.studentGuardian.findFirst({
          where: { studentId: id, relationship: 'PADRE' },
          include: { guardian: { include: { user: true } } }
        });
        if (fatherRel) {
          const fatherEmailClean = dto.fatherEmail?.trim().toLowerCase();
          await tx.guardian.update({
            where: { id: fatherRel.guardianId },
            data: {
              ...(dto.fatherPhone ? { phoneNumber: dto.fatherPhone.trim() } : {}),
              ...(fatherEmailClean && fatherEmailClean.includes('@')
                ? { user: { update: { email: fatherEmailClean } } }
                : {}),
            }
          });
        }
      }

      if (dto.motherPhone || dto.motherEmail) {
        const motherRel = await tx.studentGuardian.findFirst({
          where: { studentId: id, relationship: 'MADRE' },
          include: { guardian: { include: { user: true } } }
        });
        if (motherRel) {
          const motherEmailClean = dto.motherEmail?.trim().toLowerCase();
          await tx.guardian.update({
            where: { id: motherRel.guardianId },
            data: {
              ...(dto.motherPhone ? { phoneNumber: dto.motherPhone.trim() } : {}),
              ...(motherEmailClean && motherEmailClean.includes('@')
                ? { user: { update: { email: motherEmailClean } } }
                : {}),
            }
          });
        }
      }

      // 4. Fuente Única de Verdad: sincronizar cambios en StudentAdmission si existe
      const existingAdmission = await tx.studentAdmission.findUnique({
        where: { studentId: id },
      });
      if (existingAdmission) {
        const fullName = [student.firstName, student.lastName].filter(Boolean).join(' ').trim();
        await tx.studentAdmission.update({
          where: { studentId: id },
          data: {
            ...(fullName ? { studentFullName: fullName } : {}),
            ...(dto.identification !== undefined ? { studentIdentification: dto.identification } : {}),
            ...(dto.address !== undefined ? { studentAddress: dto.address } : {}),
            ...(dto.placeOfBirth !== undefined ? { studentBirthPlace: dto.placeOfBirth } : {}),
            ...(dto.bloodType !== undefined ? { studentBloodType: dto.bloodType } : {}),
            ...(dto.allergies !== undefined ? { otherTreatments: dto.allergies } : {}),
            ...(dto.fatherPhone !== undefined ? { fatherCellPhone: dto.fatherPhone } : {}),
            ...(dto.fatherEmail !== undefined ? { fatherEmail: dto.fatherEmail?.trim().toLowerCase() } : {}),
            ...(dto.motherPhone !== undefined ? { motherCellPhone: dto.motherPhone } : {}),
            ...(dto.motherEmail !== undefined ? { motherEmail: dto.motherEmail?.trim().toLowerCase() } : {}),
          },
        });
      }

      return student;
    });
  }

  async remove(tenantId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      // Limpieza manual preventiva de todas las relaciones
      await tx.studentAdmission.deleteMany({ where: { studentId: id } });
      await tx.studentGuardian.deleteMany({ where: { studentId: id } });
      await tx.enrollment.deleteMany({ where: { studentId: id } });
      await tx.medicalRecord.deleteMany({ where: { studentId: id } });
      await tx.attendance.deleteMany({ where: { studentId: id } });
      await tx.dailyLog.deleteMany({ where: { studentId: id } });
      
      return tx.student.delete({
        where: { id, tenantId }
      });
    });
  }

  async updateAdmissionFicha(tenantId: string, studentId: string, dto: UpdateAdmissionFichaDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Actualizar Datos del Estudiante
      await tx.student.update({
        where: { id: studentId, tenantId },
        data: {
          placeOfBirth: dto.placeOfBirth,
          courseApplied: dto.courseApplied,
          prevAdmissionRequested: dto.prevAdmissionRequested,
          photoUrl: dto.studentPhotoUrl,
          signatureUrl: dto.studentSignatureUrl,
        }
      });

      // 2. Upsert Ficha Médica
      await tx.medicalRecord.upsert({
        where: { studentId },
        create: {
          tenantId,
          studentId,
          hasExternalSupport: dto.hasExternalSupport || false,
          supportTypes: dto.supportTypes,
          supportStartEnd: dto.supportStartEnd,
          isTakingPsychotropic: dto.isTakingPsychotropic || false,
          psychotropicDrug: dto.psychotropicDrug,
          psychotropicDose: dto.psychotropicDose,
          otherTreatments: dto.otherTreatments,
        },
        update: {
          hasExternalSupport: dto.hasExternalSupport,
          supportTypes: dto.supportTypes,
          supportStartEnd: dto.supportStartEnd,
          isTakingPsychotropic: dto.isTakingPsychotropic,
          psychotropicDrug: dto.psychotropicDrug,
          psychotropicDose: dto.psychotropicDose,
          otherTreatments: dto.otherTreatments,
        }
      });

      // 3. Gestión Intensiva de Padres (Creación de Cuentas Automática)
      const syncGuardian = async (prefix: 'father' | 'mother' | 'rep') => {
        const email = dto[`${prefix}Email` as keyof UpdateAdmissionFichaDto] as string;
        const fullName = dto[`${prefix}FullName` as keyof UpdateAdmissionFichaDto] as string;
        const identification = dto[`${prefix}Identification` as keyof UpdateAdmissionFichaDto] as string;
        const relationshipName = prefix === 'father' ? 'PADRE' : prefix === 'mother' ? 'MADRE' : dto.repRelationship || 'REPRESENTANTE';

        if (!email || !identification) return;

        // A) Aseguramos el Usuario y el Guardián
        const guardianId = await this.ensureGuardianUser(tx, tenantId, {
            email,
            fullName: fullName || relationshipName, // Fallback al nombre de relación si no hay nombre
            identification,
            phone: dto[`${prefix}ConventionalPhone` as keyof UpdateAdmissionFichaDto] as string
        });

        // B) Aseguramos la vinculación Estudiante <-> Guardián
        const existingRel = await tx.studentGuardian.findFirst({
            where: { studentId, guardianId, tenantId }
        });

        if (!existingRel) {
            await tx.studentGuardian.create({
                data: {
                    tenantId,
                    studentId,
                    guardianId,
                    relationship: relationshipName,
                    isFinancialResponsible: (dto.financialResponsible === 'DAD' && prefix === 'father') || 
                                           (dto.financialResponsible === 'MOM' && prefix === 'mother') ||
                                           (dto.financialResponsible === 'OTHER' && prefix === 'rep')
                }
            });
        }

        // C) Actualizamos datos extra del perfil
        await tx.guardian.update({
            where: { id: guardianId },
            data: {
                birthDate: dto[`${prefix}BirthDate` as keyof UpdateAdmissionFichaDto] ? new Date(dto[`${prefix}BirthDate` as keyof UpdateAdmissionFichaDto] as string) : undefined,
                birthPlace: dto[`${prefix}BirthPlace` as keyof UpdateAdmissionFichaDto] as string,
                profession: dto[`${prefix}Profession` as keyof UpdateAdmissionFichaDto] as string,
                workPlace: dto[`${prefix}WorkPlace` as keyof UpdateAdmissionFichaDto] as string,
                conventionalPhone: dto[`${prefix}ConventionalPhone` as keyof UpdateAdmissionFichaDto] as string,
                signatureUrl: prefix === 'father' ? dto.fatherSignatureUrl : 
                              prefix === 'mother' ? dto.motherSignatureUrl : 
                              prefix === 'rep' ? dto.repSignatureUrl : undefined,
            }
        });
      };

      await syncGuardian('father');
      await syncGuardian('mother');
      await syncGuardian('rep');

      // 4. Matriculación Automática (Si el curso aplicado coincide con uno existente)
      if (dto.courseApplied) {
        const course = await tx.course.findFirst({
            where: { 
                tenantId, 
                name: { contains: dto.courseApplied, mode: 'insensitive' } 
            }
        });

        if (course) {
            const existingEnrollment = await tx.enrollment.findFirst({
                where: { studentId, courseId: course.id, tenantId }
            });

            if (!existingEnrollment) {
                await tx.enrollment.create({
                    data: {
                        tenantId,
                        studentId,
                        courseId: course.id,
                        status: 'ENROLLED'
                    }
                });
                console.log(`[StudentService] Auto-matriculación exitosa: Estudiante ${studentId} en ${course.name}`);
            }
        }
      }

      return { success: true };
    });
  }

  async getAdmissionStatus(tenantId: string, studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId, tenantId },
      select: { admissionStatus: true }
    });
    if (!student) return null;
    
    return {
      status: student.admissionStatus,
      admissionComplete: student.admissionStatus === 'COMPLETED'
    };
  }

  async submitAdmission(tenantId: string, studentId: string, dto: any) {
    const persistedDto = {
      ...dto,
      ...(dto.studentPhotoUrl !== undefined
        ? { studentPhotoUrl: await this.mediaStorage.saveBase64Image(tenantId, 'admissions', dto.studentPhotoUrl) }
        : {}),
      ...(dto.fatherSignatureUrl !== undefined
        ? { fatherSignatureUrl: await this.mediaStorage.saveBase64Image(tenantId, 'admissions', dto.fatherSignatureUrl) }
        : {}),
      ...(dto.motherSignatureUrl !== undefined
        ? { motherSignatureUrl: await this.mediaStorage.saveBase64Image(tenantId, 'admissions', dto.motherSignatureUrl) }
        : {}),
      ...(dto.repSignatureUrl !== undefined
        ? { repSignatureUrl: await this.mediaStorage.saveBase64Image(tenantId, 'admissions', dto.repSignatureUrl) }
        : {}),
      ...(dto.signatureUrl !== undefined
        ? { signatureUrl: await this.mediaStorage.saveBase64Image(tenantId, 'admissions', dto.signatureUrl) }
        : {}),
    };

    return this.prisma.$transaction(async (tx) => {
      // 1. Guardar o actualizar los datos de la ficha
      await tx.studentAdmission.upsert({
        where: { studentId },
        create: { ...persistedDto, studentId, tenantId },
        update: { ...persistedDto, tenantId }
      });
      // 2. Marcar al estudiante como matriculado/completado
      await tx.student.update({
        where: { id: studentId },
        data: {
          admissionStatus: 'COMPLETED',
          address: dto.studentAddress,
          identification: dto.studentIdentification
        }
      });
      return { success: true };
    });
  }

  async publicRegistration(dto: any) {
    const {
      tenantSlug,
      signature,
      gender,
      studentBloodType,
      medicalObservations,
      pediatricianName,
      pediatricianPhone,
      emergencyContactName,
      emergencyContactPhone,
      acceptedDataTreatment,
      ...data
    } = dto;
    
    // Resolver institución dinámicamente por slug con fallback seguro a 'soulday'
    const targetSlug = (tenantSlug || process.env.DEFAULT_TENANT_SLUG || 'soulday').trim().toLowerCase();
    const tenant =
      (await this.prisma.tenant.findUnique({ where: { slug: targetSlug } })) ||
      (await this.prisma.tenant.findUnique({ where: { slug: process.env.DEFAULT_TENANT_SLUG || 'soulday' } }));

    if (!tenant) throw new Error("Institución no encontrada");

    return this.prisma.$transaction(async (tx) => {
      // 1. Crear al Estudiante (Registro rápido)
      const rawFullName = (data.studentFullName || '').trim();
      const nameParts = rawFullName.split(/\s+/);
      const firstName = nameParts[0] || 'Párvulo';
      const lastName = nameParts.slice(1).join(' ') || ' ';

      const student = await tx.student.create({
        data: {
          tenantId: tenant.id,
          firstName,
          lastName,
          identification: data.studentIdentification?.trim() || null,
          dateOfBirth: new Date(data.studentBirthDate),
          gender: gender === 'Niño' ? 'MALE' : gender === 'Niña' ? 'FEMALE' : (gender || 'NOT_SPECIFIED'), 
          address: data.studentAddress?.trim() || null,
          admissionStatus: 'COMPLETED'
        }
      });

      // 2. Crear Ficha de Admisión Detallada (Whitelisting estricto contra schema StudentAdmission)
      await tx.studentAdmission.create({
        data: {
          studentId: student.id,
          tenantId: tenant.id,
          studentFullName: rawFullName || null,
          studentIdentification: data.studentIdentification?.trim() || null,
          studentBirthDate: data.studentBirthDate || null,
          studentBirthPlace: data.studentBirthPlace || null,
          studentAddress: data.studentAddress?.trim() || null,
          studentPhotoUrl: await this.mediaStorage.saveBase64Image(tenant.id, 'admissions', data.studentPhotoUrl),
          studentBloodType: studentBloodType || null,
          courseApplied: data.courseApplied || null,
          period: data.period || '2026',
          prevAdmissionRequested: Boolean(data.prevAdmissionRequested),

          fatherFullName: data.fatherFullName?.trim() || null,
          fatherIdentification: data.fatherIdentification?.trim() || null,
          fatherCellPhone: data.fatherCellPhone?.trim() || null,
          fatherEmail: data.fatherEmail?.trim().toLowerCase() || null,
          fatherSignatureUrl: await this.mediaStorage.saveBase64Image(tenant.id, 'admissions', data.fatherSignatureUrl),

          motherFullName: data.motherFullName?.trim() || null,
          motherIdentification: data.motherIdentification?.trim() || null,
          motherCellPhone: data.motherCellPhone?.trim() || null,
          motherEmail: data.motherEmail?.trim().toLowerCase() || null,
          motherSignatureUrl: await this.mediaStorage.saveBase64Image(tenant.id, 'admissions', data.motherSignatureUrl),

          hasOtherRep: Boolean(data.hasOtherRep),
          repFullName: data.repFullName?.trim() || null,
          repIdentification: data.repIdentification?.trim() || null,
          repCellPhone: data.repCellPhone?.trim() || null,
          repRelation: data.repRelation?.trim() || null,
          repSignatureUrl: await this.mediaStorage.saveBase64Image(tenant.id, 'admissions', data.repSignatureUrl),

          financialResponsible: data.financialResponsible || 'DAD',
          hasExternalSupport: Boolean(data.hasExternalSupport),
          supportTypes: data.supportTypes || null,
          supportDates: data.supportDates || null,
          isTakingPsychotropic: Boolean(data.isTakingPsychotropic),
          psychotropicDrug: data.psychotropicDrug || null,
          psychotropicDose: data.psychotropicDose || null,
          otherTreatments: medicalObservations || data.otherTreatments || null,

          acceptedContract: data.acceptedContract === true || data.acceptedContract === 'true',
          authorizeImage: data.authorizeImage === true || data.authorizeImage === 'true',
          signatureUrl: await this.mediaStorage.saveBase64Image(tenant.id, 'admissions', signature || data.signatureUrl),
          submittedAt: new Date(),
        }
      });

      // 3. Asegurar Padres y credenciales (Usa la lógica centralizada ensureGuardianUser)
      const fatherEmail = data.fatherEmail?.trim().toLowerCase();
      const fatherId = fatherEmail ? await this.ensureGuardianUser(tx, tenant.id, {
          email: fatherEmail,
          fullName: data.fatherFullName?.trim() || 'Padre',
          identification: data.fatherIdentification?.trim() || 'N/A',
          phone: data.fatherCellPhone?.trim()
      }) : null;

      const motherEmail = data.motherEmail?.trim().toLowerCase();
      const motherId = motherEmail ? await this.ensureGuardianUser(tx, tenant.id, {
          email: motherEmail,
          fullName: data.motherFullName?.trim() || 'Madre',
          identification: data.motherIdentification?.trim() || 'N/A',
          phone: data.motherCellPhone?.trim()
      }) : null;

      if (fatherId) {
          await tx.studentGuardian.create({
              data: {
                tenantId: tenant.id,
                studentId: student.id,
                guardianId: fatherId,
                relationship: 'PADRE',
                isFinancialResponsible: data.financialResponsible === 'DAD'
              }
          });
      }
      if (motherId) {
          await tx.studentGuardian.create({
              data: {
                tenantId: tenant.id,
                studentId: student.id,
                guardianId: motherId,
                relationship: 'MADRE',
                isFinancialResponsible: data.financialResponsible === 'MOM'
              }
          });
      }

      // 4. Crear Ficha Médica Completa (Para el módulo de Bienestar Infantil)
      await tx.medicalRecord.create({
          data: {
              tenantId: tenant.id,
              studentId: student.id,
              bloodType: studentBloodType || 'S/N',
              allergies: medicalObservations || 'Ninguna registrada',
              pediatricianName: pediatricianName || null,
              pediatricianPhone: pediatricianPhone || null,
              emergencyContactName: emergencyContactName || null,
              emergencyContactPhone: emergencyContactPhone || null,
          }
      });

      return { success: true, studentId: student.id };
    });
  }
}


