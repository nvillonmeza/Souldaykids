import {
  Injectable,
  NestMiddleware,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../services/redis.service';

export interface RequestWithTenant extends Request {
  tenant: any;
}

interface CachedTenant {
  tenant: any;
  expiresAt: number;
}

const TENANT_CACHE_TTL_SECONDS = 60;
const TENANT_CACHE_TTL_MS = TENANT_CACHE_TTL_SECONDS * 1000;
const RESERVED_SUBDOMAINS = new Set(['www', 'educations', 'mail', 'api', 'admin']);

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);
  private readonly memoryCache = new Map<string, CachedTenant>();
  private readonly defaultSlug = process.env.DEFAULT_TENANT_SLUG || 'soulday';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private async getCached(key: string): Promise<any | null> {
    const redisHit = await this.redis.getJson<any>(`tenant:v1:${key}`);
    if (redisHit) return redisHit;

    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return entry.tenant;
  }

  private async setCached(key: string, tenant: any): Promise<void> {
    this.memoryCache.set(key, {
      tenant,
      expiresAt: Date.now() + TENANT_CACHE_TTL_MS,
    });
    await this.redis.setJson(`tenant:v1:${key}`, tenant, TENANT_CACHE_TTL_SECONDS);
  }

  async use(req: RequestWithTenant, res: Response, next: NextFunction) {
    const headerTenantId = (req.headers['x-tenant-id'] as string | undefined)?.trim();
    const rawHost = (
      (req.headers['x-tenant-domain'] as string | undefined) ||
      (req.headers['x-forwarded-host'] as string | undefined) ||
      req.headers.host ||
      ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '')
      .replace(/^www\./, '');

    const cacheKey = headerTenantId ? `id:${headerTenantId}` : `host:${rawHost || this.defaultSlug}`;
    const cached = await this.getCached(cacheKey);
    if (cached) {
      req.tenant = cached;
      return next();
    }

    let tenant: any = null;

    // 1. Resolución explícita por header x-tenant-id
    if (headerTenantId) {
      tenant = await this.prisma.tenant.findFirst({
        where: { OR: [{ id: headerTenantId }, { slug: headerTenantId }] },
      });
    }

    // 2. Resolución por dominio personalizado o subdominio (<slug>.dominio.com)
    if (!tenant && rawHost && !rawHost.includes('localhost') && !/^\d+\.\d+\.\d+\.\d+$/.test(rawHost)) {
      tenant = await this.prisma.tenant.findFirst({
        where: { customDomain: rawHost },
      });

      if (!tenant) {
        const parts = rawHost.split('.');
        if (parts.length >= 3 && !RESERVED_SUBDOMAINS.has(parts[0])) {
          tenant = await this.prisma.tenant.findUnique({
            where: { slug: parts[0] },
          });
        }
      }
    }

    // 3. Fallback seguro al tenant por defecto ('soulday')
    if (!tenant) {
      tenant = await this.prisma.tenant.findUnique({
        where: { slug: this.defaultSlug },
      });
    }

    if (!tenant) {
      this.logger.error(`TENANT NO ENCONTRADO (host=${rawHost}, defaultSlug=${this.defaultSlug})`);
      throw new NotFoundException('Institución no configurada correctamente.');
    }

    await this.setCached(cacheKey, tenant);
    req.tenant = tenant;
    next();
  }
}
