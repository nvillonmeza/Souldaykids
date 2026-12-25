import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeHost(value: string | undefined): string | undefined {
    if (!value) return undefined;
    return value.split(',')[0]?.trim().split(':')[0]?.toLowerCase();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const host = this.normalizeHost(
      (request.headers['x-forwarded-host'] as string | undefined) ??
        (request.headers.host as string | undefined),
    );
    const allowedHosts = (
      process.env.SUPER_ADMIN_ALLOWED_HOSTS ??
      'admin.korevix.com,localhost,127.0.0.1'
    )
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);

    if (host && allowedHosts.length > 0 && !allowedHosts.includes(host)) {
      throw new ForbiddenException('Super admin host is not allowed');
    }

    const apiKey = request.headers['x-super-admin-key'] as string | undefined;
    const configuredApiKey = process.env.SUPER_ADMIN_API_KEY;

    if (configuredApiKey && apiKey && apiKey === configuredApiKey) {
      request.superAdmin = { authMode: 'api-key' };
      return true;
    }

    const authHeader = request.headers.authorization as string | undefined;
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length)
        : undefined;
    const jwtSecret = process.env.JWT_SECRET;

    if (!token || !jwtSecret) {
      throw new UnauthorizedException('Authentication required');
    }

    let payload: { sub?: string; email?: string };
    try {
      payload = jwt.verify(token, jwtSecret) as {
        sub?: string;
        email?: string;
      };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }

    const userId = payload.sub;

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const allowedEmails = (
      process.env.SUPER_ADMIN_EMAILS ?? 'admin@sistema.edu'
    )
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!allowedEmails.includes(user.email.toLowerCase())) {
      throw new ForbiddenException('Super admin access required');
    }

    request.user = { userId: user.id, email: user.email };
    request.superAdmin = user;
    return true;
  }
}
