import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;
    const tenantId = request.tenant?.id;

    if (!userId || !tenantId) {
      throw new ForbiddenException('Missing tenant or user context');
    }

    const tenantUser = await this.prisma.tenantUser.findFirst({
      where: {
        userId,
        tenantId,
        status: UserStatus.ACTIVE,
      },
      select: { role: true },
    });

    if (!tenantUser || !requiredRoles.includes(tenantUser.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
