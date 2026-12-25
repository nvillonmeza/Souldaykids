import { Injectable, ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateInternalLogDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  type?: 'NOVEDAD' | 'INCIDENTE' | 'INDICACION';

  @IsOptional()
  @IsString()
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  @IsOptional()
  @IsString()
  studentId?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  studentIds?: string[];

  @IsOptional()
  @IsString()
  actionTaken?: string;

  @IsOptional()
  @IsString()
  privateNotes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];
}

export class UpdateInternalLogDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  @IsOptional()
  @IsString()
  actionTaken?: string;

  @IsOptional()
  @IsString()
  privateNotes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];
}

@Injectable()
export class InternalLogsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Listar registros de la bitácora privada (Solo Admin y Profesoras) ──────
  async findAll(
    tenantId: string,
    userRole: string,
    query?: { studentId?: string; type?: string },
  ) {
    if (userRole !== 'ADMIN' && userRole !== 'OWNER' && userRole !== 'TEACHER') {
      throw new ForbiddenException('Acceso restringido a personal docente y directivo.');
    }

    const where: any = { tenantId };

    if (query?.studentId) {
      where.OR = [
        { studentId: query.studentId },
        { studentIds: { has: query.studentId } },
      ];
    }

    if (query?.type && ['NOVEDAD', 'INCIDENTE', 'INDICACION'].includes(query.type)) {
      where.type = query.type;
    }

    const incidents = await this.prisma.studentIncident.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { date: 'desc' },
      take: 100,
    });

    // Enriquecer con información de autores
    const authorIds = Array.from(
      new Set(incidents.map((i) => i.reportedBy).filter((id): id is string => Boolean(id))),
    );

    const authors = authorIds.length > 0
      ? await this.prisma.user.findMany({
          where: { id: { in: authorIds } },
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
            tenantUsers: {
              where: { tenantId },
              select: { role: true },
            },
          },
        })
      : [];

    const authorMap = new Map(
      authors.map((a) => [
        a.id,
        {
          fullName: a.fullName,
          email: a.email,
          avatarUrl: a.avatarUrl,
          role: a.tenantUsers[0]?.role || 'STAFF',
        },
      ]),
    );

    // Enriquecer con múltiples alumnos si existen
    const allStuIds = new Set<string>();
    incidents.forEach((inc) => {
      if (inc.studentId) allStuIds.add(inc.studentId);
      if (Array.isArray(inc.studentIds)) {
        inc.studentIds.forEach((id: string) => allStuIds.add(id));
      }
    });

    const studentsList = allStuIds.size > 0
      ? await this.prisma.student.findMany({
          where: { id: { in: Array.from(allStuIds) }, tenantId },
          select: { id: true, firstName: true, lastName: true },
        })
      : [];

    const studentMap = new Map(studentsList.map((s) => [s.id, s]));

    return incidents.map((inc) => {
      const author = inc.reportedBy ? authorMap.get(inc.reportedBy) : null;
      const incStudentIds: string[] = Array.isArray(inc.studentIds) && inc.studentIds.length > 0
        ? inc.studentIds
        : (inc.studentId ? [inc.studentId] : []);

      const associatedStudents = incStudentIds
        .map((id) => studentMap.get(id))
        .filter((s): s is { id: string; firstName: string; lastName: string } => Boolean(s));

      return {
        ...inc,
        students: associatedStudents,
        authorName: author?.fullName || 'Personal SoulDay',
        authorEmail: author?.email || '',
        authorRole: author?.role || (inc.type === 'INDICACION' ? 'ADMIN' : 'TEACHER'),
      };
    });
  }

  // ─── Crear novedad / incidente / indicación ────────────────────────────────
  async create(
    tenantId: string,
    userId: string,
    userRole: string,
    dto: CreateInternalLogDto,
  ) {
    if (userRole !== 'ADMIN' && userRole !== 'OWNER' && userRole !== 'TEACHER') {
      throw new ForbiddenException('Solo el personal autorizado puede registrar novedades internas.');
    }

    if (!dto.title || dto.title.trim() === '') {
      throw new BadRequestException('El título o asunto es obligatorio.');
    }

    if (!dto.description || dto.description.trim() === '') {
      throw new BadRequestException('La descripción es obligatoria.');
    }

    const type = dto.type || 'NOVEDAD';

    // Validación estricta: solo ADMIN/OWNER puede emitir INDICACION
    if (type === 'INDICACION' && userRole !== 'ADMIN' && userRole !== 'OWNER') {
      throw new ForbiddenException('Solo el rol administrativo puede emitir indicaciones de dirección.');
    }

    const severity = dto.severity || 'LOW';

    // Procesar lista de alumnos (soporte de selección múltiple)
    let studentIds: string[] = Array.isArray(dto.studentIds)
      ? dto.studentIds.filter((id): id is string => typeof id === 'string' && id.trim() !== '')
      : [];

    if (dto.studentId && typeof dto.studentId === 'string' && dto.studentId.trim() !== '') {
      if (!studentIds.includes(dto.studentId)) {
        studentIds.unshift(dto.studentId);
      }
    }

    const primaryStudentId = studentIds.length > 0 ? studentIds[0] : null;

    if (studentIds.length > 0) {
      const count = await this.prisma.student.count({
        where: { id: { in: studentIds }, tenantId },
      });
      if (count !== studentIds.length) {
        throw new BadRequestException('Uno o más estudiantes especificados no pertenecen a esta institución.');
      }
    }

    const created = await this.prisma.studentIncident.create({
      data: {
        tenantId,
        studentId: primaryStudentId,
        studentIds,
        title: dto.title.trim(),
        description: dto.description.trim(),
        type,
        severity: severity as any,
        date: new Date(),
        reportedBy: userId,
        actionTaken: dto.actionTaken?.trim() || null,
        privateNotes: dto.privateNotes?.trim() || null,
        mediaUrls: Array.isArray(dto.mediaUrls) ? dto.mediaUrls : [],
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Enriquecer alumnos
    const associatedStudents = studentIds.length > 0
      ? await this.prisma.student.findMany({
          where: { id: { in: studentIds }, tenantId },
          select: { id: true, firstName: true, lastName: true },
        })
      : [];

    const authorUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        tenantUsers: {
          where: { tenantId },
          select: { role: true },
        },
      },
    });

    return {
      ...created,
      students: associatedStudents,
      authorName: authorUser?.fullName || 'Personal SoulDay',
      authorEmail: authorUser?.email || '',
      authorRole: authorUser?.tenantUsers[0]?.role || userRole,
    };
  }

  // ─── Actualizar novedad o indicación ───────────────────────────────────────
  async update(
    tenantId: string,
    id: string,
    userId: string,
    userRole: string,
    dto: UpdateInternalLogDto,
  ) {
    const existing = await this.prisma.studentIncident.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException('Registro no encontrado.');
    }

    // Profesora solo puede actualizar sus propios registros; Admin cualquiera
    const isAdmin = userRole === 'ADMIN' || userRole === 'OWNER';
    if (!isAdmin && existing.reportedBy !== userId) {
      throw new ForbiddenException('No tienes permiso para modificar este registro.');
    }

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.severity !== undefined) data.severity = dto.severity as any;
    if (dto.actionTaken !== undefined) data.actionTaken = dto.actionTaken?.trim() || null;
    if (dto.privateNotes !== undefined && isAdmin) data.privateNotes = dto.privateNotes?.trim() || null;
    if (Array.isArray(dto.mediaUrls)) data.mediaUrls = dto.mediaUrls;

    return this.prisma.studentIncident.update({
      where: { id },
      data,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  // ─── Eliminar registro (Admin/Owner o Autor) ───────────────────────────
  async remove(tenantId: string, id: string, userId: string, userRole: string) {
    let isAdmin = userRole === 'ADMIN' || userRole === 'OWNER';
    if (!isAdmin) {
      const tu = await this.prisma.tenantUser.findFirst({
        where: { userId, tenantId, status: 'ACTIVE' },
        select: { role: true },
      });
      if (tu && (tu.role === 'ADMIN' || tu.role === 'OWNER')) {
        isAdmin = true;
      }
    }

    const existing = await this.prisma.studentIncident.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException('Registro no encontrado.');
    }

    if (!isAdmin && existing.reportedBy !== userId) {
      throw new ForbiddenException('Solo la dirección o el autor pueden eliminar este registro.');
    }

    return this.prisma.studentIncident.delete({
      where: { id },
    });
  }
}
