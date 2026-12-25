import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSuperTenantDto } from '../dto/create-super-tenant.dto';
import { SaaSTenantStatus } from '../dto/update-tenant-status.dto';
import { TenantPlan, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UpdateTenantPlanDto } from '../dto/update-tenant-plan.dto';
import { CreateTenantUserDto } from '../dto/create-tenant-user.dto';
import { UpdateTenantSettingsDto } from '../dto/update-tenant-settings.dto';
import { ListTenantsQueryDto } from '../dto/list-tenants-query.dto';
import { ListUsersQueryDto } from '../dto/list-users-query.dto';
import { CreateSaasPlanDto, UpdateSaasPlanDto } from '../dto/saas-plan.dto';

@Injectable()
export class SuperAdminService {
  constructor(private readonly prisma: PrismaService) { }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true, createdAt: true },
    });
  }

  async listTenants(query: ListTenantsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const tenants = await this.prisma.tenant.findMany({
      where: search
        ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
            { ruc: { contains: search, mode: 'insensitive' } },
          ],
        }
        : undefined,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        users: {
          where: { role: UserRole.OWNER },
          include: {
            user: { select: { id: true, email: true, fullName: true } },
          },
          take: 1,
        },
      },
    });

    const mapped = tenants.map((tenant) => {
      const settings = (tenant.settings ?? {}) as Record<string, unknown>;
      const saasStatus =
        (settings.saasStatus as SaaSTenantStatus | undefined) ??
        SaaSTenantStatus.ACTIVE;

      return {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        ruc: tenant.ruc,
        institutionType: tenant.institutionType,
        educationLevel: tenant.educationLevel,
        plan: tenant.plan,
        createdAt: tenant.createdAt,
        saasStatus,
        owner: tenant.users[0]?.user ?? null,
      };
    });

    const filtered = query.status
      ? mapped.filter((tenant) => tenant.saasStatus === query.status)
      : mapped;

    return {
      data: filtered,
      meta: {
        page,
        limit,
        count: filtered.length,
      },
    };
  }

  async createTenant(dto: CreateSuperTenantDto) {
    const existingTenant = await this.prisma.tenant.findFirst({
      where: {
        OR: [{ slug: dto.slug }, { ruc: dto.ruc }],
      },
      select: { id: true, slug: true, ruc: true },
    });

    if (existingTenant) {
      throw new BadRequestException('Tenant already exists with slug or ruc');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.ownerEmail },
    });

    const hashedPassword = await bcrypt.hash(dto.ownerPassword, 10);

    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          customDomain: dto.customDomain,
          ruc: dto.ruc,
          institutionType: dto.institutionType,
          educationLevel: dto.educationLevel ?? 'SCHOOL',
          regime: dto.regime,
          plan: dto.plan ?? 'FREE',
          settings: {
            saasStatus: SaaSTenantStatus.ACTIVE,
            logoUrl: dto.logoUrl,
            primaryColor: dto.primaryColor,
            secondaryColor: dto.secondaryColor,
          },
        },
      });

      const owner = existingUser
        ? existingUser
        : await tx.user.create({
          data: {
            email: dto.ownerEmail,
            fullName: dto.ownerFullName,
            encryptedPassword: hashedPassword,
          },
        });

      const ownerLink = await tx.tenantUser.findFirst({
        where: { tenantId: tenant.id, userId: owner.id },
      });

      if (!ownerLink) {
        await tx.tenantUser.create({
          data: {
            tenantId: tenant.id,
            userId: owner.id,
            role: UserRole.OWNER,
            status: UserStatus.ACTIVE,
          },
        });
      }

      return {
        tenant,
        owner: { id: owner.id, email: owner.email, fullName: owner.fullName },
      };
    });
  }

  async updateTenantStatus(tenantId: string, status: SaaSTenantStatus) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, settings: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const currentSettings = (tenant.settings ?? {}) as Record<string, unknown>;

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        settings: {
          ...currentSettings,
          saasStatus: status,
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        settings: true,
      },
    });
  }

  async updateTenantPlan(tenantId: string, plan: TenantPlan) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { plan },
      select: {
        id: true,
        name: true,
        slug: true,
        plan: true,
      },
    });
  }

  async updateTenantSettings(tenantId: string, dto: UpdateTenantSettingsDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, settings: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const currentSettings = (tenant.settings ?? {}) as Record<string, unknown>;

    // Merge only defined fields
    const newSettings = {
      ...currentSettings,
      ...(dto.logoUrl ? { logoUrl: dto.logoUrl } : {}),
      ...(dto.primaryColor ? { primaryColor: dto.primaryColor } : {}),
      ...(dto.secondaryColor ? { secondaryColor: dto.secondaryColor } : {}),
      ...(dto.extraSettings ?? {}),
    };

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        settings: newSettings,
      },
      select: {
        id: true,
        name: true,
        settings: true,
      },
    });
  }

  async getTenantById(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        users: {
          select: {
            userId: true,
            role: true,
            status: true,
            user: { select: { id: true, email: true, fullName: true } },
          },
        },
        _count: {
          select: {
            users: true,
            students: true,
            courses: true,
            invoices: true,
            payments: true,
          },
        },
      },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const settings = (tenant.settings ?? {}) as Record<string, unknown>;
    const saasStatus =
      (settings.saasStatus as SaaSTenantStatus | undefined) ??
      SaaSTenantStatus.ACTIVE;

    return {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      customDomain: tenant.customDomain,
      ruc: tenant.ruc,
      institutionType: tenant.institutionType,
      educationLevel: tenant.educationLevel,
      plan: tenant.plan,
      createdAt: tenant.createdAt,
      saasStatus,
      settings: tenant.settings,
      users: tenant.users.map((u) => ({
        userId: u.userId,
        role: u.role,
        status: u.status,
        user: u.user,
      })),
      metrics: tenant._count,
    };
  }

  async createTenantUser(tenantId: string, dto: CreateTenantUserDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, name: true, slug: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { email: dto.email },
      });

      const user =
        existingUser ??
        (await tx.user.create({
          data: {
            email: dto.email,
            fullName: dto.fullName,
            encryptedPassword: hashedPassword,
          },
        }));

      // Keep one active assignment per tenant-user pair.
      const existingTenantUser = await tx.tenantUser.findFirst({
        where: {
          tenantId,
          userId: user.id,
        },
      });

      const tenantUser = existingTenantUser
        ? await tx.tenantUser.update({
          where: { id: existingTenantUser.id },
          data: {
            role: dto.role,
            status: dto.status ?? UserStatus.ACTIVE,
          },
        })
        : await tx.tenantUser.create({
          data: {
            tenantId,
            userId: user.id,
            role: dto.role,
            status: dto.status ?? UserStatus.ACTIVE,
          },
        });

      return {
        tenant,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          createdAt: user.createdAt,
        },
        assignment: {
          id: tenantUser.id,
          role: tenantUser.role,
          status: tenantUser.status,
        },
      };
    });
  }

  async getTenantDirectory(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        slug: true,
        customDomain: true,
        institutionType: true,
        educationLevel: true,
        plan: true,
        settings: true,
        createdAt: true,
      },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const tenantUsers = await this.prisma.tenantUser.findMany({
      where: { tenantId },
      orderBy: { user: { createdAt: 'desc' } },
      select: {
        id: true,
        role: true,
        status: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            createdAt: true,
          },
        },
      },
    });

    const [studentsCount, invoicesCount, paymentsCount, conversationsCount] =
      await this.prisma.$transaction([
        this.prisma.student.count({ where: { tenantId } }),
        this.prisma.invoice.count({ where: { tenantId } }),
        this.prisma.payment.count({ where: { tenantId } }),
        this.prisma.conversation.count({ where: { tenantId } }),
      ]);

    const eventTake = 8;
    const [
      invoices,
      payments,
      tasks,
      announcements,
      messages,
      conversations,
      pickups,
      incidents,
    ] = await this.prisma.$transaction([
      this.prisma.invoice.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: { id: true, concept: true, amount: true, status: true, createdAt: true },
      }),
      this.prisma.payment.findMany({
        where: { tenantId },
        orderBy: { paymentDate: 'desc' },
        take: eventTake,
        select: { id: true, amount: true, method: true, status: true, paymentDate: true },
      }),
      this.prisma.academicTask.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: { id: true, title: true, type: true, createdAt: true },
      }),
      this.prisma.announcement.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: { id: true, title: true, createdAt: true },
      }),
      this.prisma.message.findMany({
        where: { conversation: { tenantId } },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: {
          id: true,
          createdAt: true,
          sender: { select: { fullName: true } },
        },
      }),
      this.prisma.conversation.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: { id: true, title: true, createdAt: true },
      }),
      this.prisma.authorizedPickup.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: eventTake,
        select: { id: true, firstName: true, lastName: true, relationship: true, createdAt: true },
      }),
      this.prisma.studentIncident.findMany({
        where: { tenantId },
        orderBy: { date: 'desc' },
        take: eventTake,
        select: { id: true, title: true, severity: true, date: true },
      }),
    ]);

    const roleSummary = tenantUsers.reduce((acc: Record<string, number>, item) => {
      const key = item.role;
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    const statusSummary = tenantUsers.reduce((acc: Record<string, number>, item) => {
      const key = item.status;
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    const recentActivity = [
      ...invoices.map((e) => ({
        id: `invoice:${e.id}`,
        at: e.createdAt,
        type: 'INVOICE_CREATED',
        summary: `${e.concept} (${e.status})`,
      })),
      ...payments.map((e) => ({
        id: `payment:${e.id}`,
        at: e.paymentDate,
        type: 'PAYMENT_RECORDED',
        summary: `Pago ${e.method} (${e.status})`,
      })),
      ...tasks.map((e) => ({
        id: `task:${e.id}`,
        at: e.createdAt,
        type: 'TASK_CREATED',
        summary: `${e.title} (${e.type})`,
      })),
      ...announcements.map((e) => ({
        id: `announcement:${e.id}`,
        at: e.createdAt,
        type: 'ANNOUNCEMENT_CREATED',
        summary: e.title,
      })),
      ...messages.map((e) => ({
        id: `message:${e.id}`,
        at: e.createdAt,
        type: 'MESSAGE_SENT',
        summary: `Mensaje de ${e.sender.fullName}`,
      })),
      ...conversations.map((e) => ({
        id: `conversation:${e.id}`,
        at: e.createdAt,
        type: 'CONVERSATION_CREATED',
        summary: e.title ?? 'Conversación nueva',
      })),
      ...pickups.map((e) => ({
        id: `pickup:${e.id}`,
        at: e.createdAt,
        type: 'AUTHORIZED_PICKUP_CREATED',
        summary: `${e.firstName} ${e.lastName} (${e.relationship})`,
      })),
      ...incidents.map((e) => ({
        id: `incident:${e.id}`,
        at: e.date,
        type: 'STUDENT_INCIDENT_REPORTED',
        summary: `${e.title} (${e.severity})`,
      })),
    ]
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 25);

    return {
      tenant: {
        ...tenant,
        saasStatus:
          ((tenant.settings as Record<string, unknown> | null)?.saasStatus as
            | SaaSTenantStatus
            | undefined) ?? SaaSTenantStatus.ACTIVE,
      },
      directory: {
        users: tenantUsers.map((item) => ({
          tenantUserId: item.id,
          role: item.role,
          status: item.status,
          ...item.user,
        })),
        summary: {
          totalUsers: tenantUsers.length,
          byRole: roleSummary,
          byStatus: statusSummary,
        },
      },
      metrics: {
        students: studentsCount,
        invoices: invoicesCount,
        payments: paymentsCount,
        conversations: conversationsCount,
      },
      recentActivity,
    };
  }

  async listUsers(query: ListUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const users = await this.prisma.user.findMany({
      where: search
        ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' } },
            { fullName: { contains: search, mode: 'insensitive' } },
          ],
        }
        : undefined,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        fullName: true,
        createdAt: true,
        tenantUsers: {
          select: {
            tenantId: true,
            role: true,
            status: true,
            tenant: { select: { name: true, slug: true } },
          },
          where: {
            ...(query.tenantId ? { tenantId: query.tenantId } : {}),
            ...(query.role ? { role: query.role } : {}),
            ...(query.status ? { status: query.status } : {}),
          },
        },
      },
    });

    return {
      data: users,
      meta: {
        page,
        limit,
        count: users.length,
      },
    };
  }

  /*
  async listPlans() {
    return this.prisma.saaSPlan.findMany({
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  async createPlan(dto: CreateSaasPlanDto) {
    return this.prisma.saaSPlan.create({
      data: dto,
    });
  }

  async updatePlan(id: string, dto: UpdateSaasPlanDto) {
    return this.prisma.saaSPlan.update({
      where: { id },
      data: dto,
    });
  }
  */

  async getBillingSummary() {
    const tenants = await this.prisma.tenant.findMany({
      include: {
        _count: {
          select: {
            students: true,
            users: true,
          },
        },
      },
    });

    const summary = tenants.map((t) => {
      let fee = 0;

      // Fallback for plans
      if (t.plan === TenantPlan.PRO) fee = 45;
      else if (t.plan === TenantPlan.ENTERPRISE) fee = 150;

      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        plan: t.plan,
        studentsCount: t._count.students,
        usersCount: t._count.users,
        monthlyFee: fee,
      };
    });

    const totalRevenue = summary.reduce((sum, item) => sum + item.monthlyFee, 0);

    return {
      totalTenants: tenants.length,
      totalRevenue,
      details: summary,
    };
  }

  async updateUserStatus(userId: string, status: UserStatus) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.tenantUser.updateMany({
      where: { userId },
      data: { status },
    });

    return { userId, status };
  }
}
