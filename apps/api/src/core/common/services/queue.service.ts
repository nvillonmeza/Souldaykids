import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue, Worker, Job } from 'bullmq';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import { RedisService } from './redis.service';
import {
  TransactionalMailService,
  EnrollmentWelcomePayload,
  QrGateAlertPayload,
} from './transactional-mail.service';

export interface R2MediaSyncPayload {
  localPath: string;
  r2Key: string;
  contentType: string;
}

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private mailQueue: Queue | null = null;
  private mediaSyncQueue: Queue | null = null;
  private mailWorker: Worker | null = null;
  private mediaSyncWorker: Worker | null = null;
  private s3Client: S3Client | null = null;
  private r2Bucket: string | null = null;

  constructor(
    private readonly redisService: RedisService,
    private readonly mailService: TransactionalMailService,
  ) {
    const endpoint = process.env.R2_ENDPOINT?.trim();
    const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
    const bucket = (process.env.R2_BUCKET || 'souldaykids').trim();

    if (endpoint && accessKeyId && secretAccessKey && bucket) {
      this.r2Bucket = bucket;
      this.s3Client = new S3Client({
        region: 'auto',
        endpoint,
        credentials: { accessKeyId, secretAccessKey },
      });
      this.logger.log(`Cloudflare R2 S3 client configurado (bucket=${bucket})`);
    } else {
      this.logger.warn('Cloudflare R2 no configurado en entorno de la API.');
    }
  }

  onModuleInit() {
    const connection = this.redisService.getConnectionOptions();

    try {
      this.mailQueue = new Queue('soulday-mail', { connection });
      this.mediaSyncQueue = new Queue('soulday-media-r2', { connection });

      this.mailWorker = new Worker(
        'soulday-mail',
        async (job: Job<any>) => {
          if (job.name === 'enrollment-welcome') {
            const res = await this.mailService.sendEnrollmentWelcomeEmail(job.data as EnrollmentWelcomePayload);
            if (!res.sent && res.reason !== 'smtp_not_configured' && res.reason !== 'invalid_email') {
              throw new Error(res.reason || 'SMTP delivery failed');
            }
          } else if (job.name === 'qr-gate-alert') {
            const res = await this.mailService.sendQrGateAlertEmail(job.data as QrGateAlertPayload);
            if (!res.sent && res.reason !== 'smtp_not_configured' && res.reason !== 'invalid_email') {
              throw new Error(res.reason || 'SMTP delivery failed');
            }
          }
        },
        { connection, concurrency: 3 },
      );

      this.mediaSyncWorker = new Worker(
        'soulday-media-r2',
        async (job: Job<R2MediaSyncPayload>) => {
          if (job.name === 'r2-upload') {
            await this.uploadFileToR2(job.data);
          }
        },
        { connection, concurrency: 4 },
      );

      this.mailWorker.on('failed', (job, err) => {
        this.logger.warn(`Job mail #${job?.id} falló: ${err.message}`);
      });

      this.mediaSyncWorker.on('failed', (job, err) => {
        this.logger.warn(`Job R2 #${job?.id} falló: ${err.message}`);
      });

      this.logger.log('Colas BullMQ activas: [soulday-mail, soulday-media-r2]');
    } catch (err: any) {
      this.logger.warn(`No se pudieron inicializar colas BullMQ: ${err?.message || err}`);
    }
  }

  private async uploadFileToR2(payload: R2MediaSyncPayload): Promise<void> {
    if (!this.s3Client || !this.r2Bucket) return;
    if (!fs.existsSync(payload.localPath)) {
      this.logger.warn(`Archivo local no encontrado para sync R2: ${payload.localPath}`);
      return;
    }

    const body = fs.createReadStream(payload.localPath);
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.r2Bucket,
        Key: payload.r2Key,
        Body: body,
        ContentType: payload.contentType,
      }),
    );
    this.logger.debug(`Archivo replicado en R2: ${payload.r2Key}`);
  }

  async enqueueEnrollmentWelcome(payload: EnrollmentWelcomePayload): Promise<void> {
    if (this.mailQueue && this.redisService.isReady()) {
      await this.mailQueue.add('enrollment-welcome', payload, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 200,
      });
      return;
    }
    // Fallback seguro si Redis está reiniciando
    this.mailService.sendEnrollmentWelcomeEmail(payload).catch(() => {});
  }

  async enqueueQrGateAlert(payload: QrGateAlertPayload): Promise<void> {
    if (this.mailQueue && this.redisService.isReady()) {
      await this.mailQueue.add('qr-gate-alert', payload, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 4000 },
        removeOnComplete: 200,
        removeOnFail: 200,
      });
      return;
    }
    this.mailService.sendQrGateAlertEmail(payload).catch(() => {});
  }

  async enqueueR2MediaSync(payload: R2MediaSyncPayload): Promise<void> {
    if (!this.s3Client || !this.r2Bucket) return;

    if (this.mediaSyncQueue && this.redisService.isReady()) {
      await this.mediaSyncQueue.add('r2-upload', payload, {
        attempts: 4,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: 200,
        removeOnFail: 200,
      });
      return;
    }
    // Fallback directo no bloqueante si Redis está reiniciando
    this.uploadFileToR2(payload).catch((err) =>
      this.logger.warn(`Error en fallback R2 sync: ${err?.message || err}`),
    );
  }

  async onModuleDestroy() {
    await Promise.allSettled([
      this.mailWorker?.close(),
      this.mediaSyncWorker?.close(),
      this.mailQueue?.close(),
      this.mediaSyncQueue?.close(),
    ]);
  }
}
