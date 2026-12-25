import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis | null = null;
  private readonly host: string;
  private readonly port: number;
  private ready = false;

  constructor() {
    this.host = (process.env.REDIS_HOST || 'redis').trim();
    this.port = Number(process.env.REDIS_PORT || 6379);

    try {
      this.client = new Redis({
        host: this.host,
        port: this.port,
        maxRetriesPerRequest: null,
        enableReadyCheck: true,
        lazyConnect: false,
        retryStrategy: (times) => Math.min(times * 500, 10000),
      });

      this.client.on('ready', () => {
        this.ready = true;
        this.logger.log(`Redis conectado (${this.host}:${this.port})`);
      });

      this.client.on('error', (err) => {
        this.ready = false;
        this.logger.warn(`Redis no disponible temporalmente: ${err.message}`);
      });
    } catch (err: any) {
      this.logger.warn(`No se pudo inicializar Redis: ${err?.message || err}`);
    }
  }

  isReady(): boolean {
    return this.ready && this.client !== null;
  }

  getConnectionOptions() {
    return {
      host: this.host,
      port: this.port,
      maxRetriesPerRequest: null as null,
    };
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (!this.isReady() || !this.client) return null;
    try {
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
    if (!this.isReady() || !this.client) return;
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
      // Non-fatal cache write error
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isReady() || !this.client) return;
    try {
      await this.client.del(key);
    } catch {
      // Non-fatal
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      try {
        await this.client.quit();
      } catch {
        this.client.disconnect();
      }
    }
  }
}
