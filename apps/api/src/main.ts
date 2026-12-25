import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AllExceptionsFilter } from '@core/common/filters/all-exceptions.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const logger = new Logger('Bootstrap'); // Logger instance
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Static Assets
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });

  // Validation
  const jsonParser = require('body-parser').json({ limit: '50mb' });
  const urlencodedParser = require('body-parser').urlencoded({ limit: '50mb', extended: true });
  app.use(jsonParser);
  app.use(urlencodedParser);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties not in DTO
      transform: true, // Transform payloads to DTO instances
      forbidNonWhitelisted: true, // Throw error if extra props
    }),
  );

  // Global Error Handling
  const httpAdapter = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));

  // Security headers + lightweight rate limiting on auth & public registration
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    if (req.method === 'POST' && (req.path === '/auth/login' || req.path === '/enrollment/public-registration')) {
      const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || 'unknown').trim();
      const key = `${req.path}:${ip}`;
      const now = Date.now();
      const windowMs = req.path === '/auth/login' ? 5 * 60 * 1000 : 10 * 60 * 1000;
      const maxReqs = req.path === '/auth/login' ? 25 : 15;
      const entry = rateBuckets.get(key);

      if (!entry || now > entry.resetAt) {
        rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      } else {
        entry.count += 1;
        if (entry.count > maxReqs) {
          return res.status(429).json({
            statusCode: 429,
            message: 'Demasiados intentos. Espera unos minutos antes de reintentar.',
          });
        }
      }
    }
    next();
  });

  const corsOrigins = (process.env.CORS_ORIGIN ?? 'https://souldaykids.com,https://www.souldaykids.com,https://educations.souldaykids.com,http://localhost:3100')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS bloqueado para origen: ${origin}`), false);
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-tenant-id',
      'x-tenant-domain',
      'x-super-admin-key',
    ],
    credentials: true,
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  logger.log(`API SoulDay activa en: http://0.0.0.0:${port}`);
}
bootstrap();
