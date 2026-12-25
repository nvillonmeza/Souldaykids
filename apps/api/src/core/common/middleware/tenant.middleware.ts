import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NestMiddleware,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../../database/prisma.service';

export interface RequestWithTenant extends Request {
  tenant: any; // Type this properly with Prisma generated types if possible, or leave as any for now
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);
  constructor(private prisma: PrismaService) { }

  async use(req: RequestWithTenant, res: Response, next: NextFunction) {
    // Para SoulDay Kids (Single-Tenant), siempre usamos el tenant 'soulday'
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: 'soulday' }
    });

    if (!tenant) {
      this.logger.error('TENANT SOULDAY NO ENCONTRADO EN LA BASE DE DATOS');
      throw new NotFoundException('Institución no configurada correctamente.');
    }

    req.tenant = tenant;
    next();
  }
}
