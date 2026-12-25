import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import { QueueService } from './queue.service';

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_MEDIA_MIMES: Record<string, string> = {
  ...ALLOWED_IMAGE_MIMES,
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 35 * 1024 * 1024; // 35 MB
const MAX_IMAGE_DIMENSION = 1600;

@Injectable()
export class MediaStorageService {
  private readonly logger = new Logger(MediaStorageService.name);
  private readonly publicBaseUrl: string;

  constructor(private readonly queueService: QueueService) {
    this.publicBaseUrl = (process.env.R2_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  }

  private sanitizeSegment(segment: string): string {
    const clean = (segment || 'default').replace(/[^a-zA-Z0-9_-]/g, '');
    return clean || 'default';
  }

  private ensureDir(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  private buildPublicUrl(relativePath: string): string {
    return this.publicBaseUrl ? `${this.publicBaseUrl}${relativePath}` : relativePath;
  }

  private async optimizeImageBuffer(
    buffer: Buffer,
    mime: string,
  ): Promise<{ buffer: Buffer; ext: string; mimeType: string }> {
    // Mantener GIFs animados sin recomprimir
    if (mime === 'image/gif') {
      return { buffer, ext: 'gif', mimeType: 'image/gif' };
    }

    try {
      const optimized = await sharp(buffer)
        .rotate() // Respeta orientación EXIF de celulares
        .resize({
          width: MAX_IMAGE_DIMENSION,
          height: MAX_IMAGE_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer();

      return { buffer: optimized, ext: 'webp', mimeType: 'image/webp' };
    } catch (err: any) {
      this.logger.warn(`Fallback sin compresión WebP: ${err?.message || err}`);
      return { buffer, ext: ALLOWED_IMAGE_MIMES[mime] || 'jpg', mimeType: mime };
    }
  }

  /**
   * Converts a data:image/...;base64,... URI into an optimized WebP file under /uploads/tenants/<tenantId>/<category>/
   * and asynchronously mirrors it to Cloudflare R2 via BullMQ.
   */
  async saveBase64Image(
    tenantId: string,
    category: 'admissions' | 'daily-logs' | 'avatars',
    value?: string | null,
  ): Promise<string | null> {
    if (!value || typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;

    if (!trimmed.startsWith('data:image/')) {
      return trimmed;
    }

    const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) {
      return null;
    }

    const mime = match[1].toLowerCase();
    if (!ALLOWED_IMAGE_MIMES[mime]) {
      throw new BadRequestException(`Formato de imagen no soportado: ${mime}`);
    }

    const rawBuffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (rawBuffer.length === 0) {
      return null;
    }
    if (rawBuffer.length > MAX_IMAGE_BYTES) {
      throw new BadRequestException('La imagen supera el tamaño máximo permitido (15 MB).');
    }

    const { buffer, ext, mimeType } = await this.optimizeImageBuffer(rawBuffer, mime);

    const safeTenant = this.sanitizeSegment(tenantId);
    const uploadDir = path.resolve(process.cwd(), 'uploads', 'tenants', safeTenant, category);
    this.ensureDir(uploadDir);

    const filename = `${uuidv4()}.${ext}`;
    const targetPath = path.join(uploadDir, filename);
    fs.writeFileSync(targetPath, buffer);

    const relativeUrl = `/uploads/tenants/${safeTenant}/${category}/${filename}`;
    const r2Key = `uploads/tenants/${safeTenant}/${category}/${filename}`;

    // Replicación asíncrona a Cloudflare R2
    this.queueService
      .enqueueR2MediaSync({ localPath: targetPath, r2Key, contentType: mimeType })
      .catch(() => {});

    this.logger.debug(
      `Base64 optimizado y guardado: ${relativeUrl} (${rawBuffer.length} -> ${buffer.length} bytes)`,
    );
    return this.buildPublicUrl(relativeUrl);
  }

  /**
   * Validates, optimizes (WebP for images), stores locally, and asynchronously replicates to Cloudflare R2.
   */
  async saveUploadedFile(
    tenantId: string,
    category: 'daily-logs' | 'admissions',
    file: Express.Multer.File,
  ): Promise<{ url: string; mimeType: string; size: number }> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Archivo requerido.');
    }

    const mime = (file.mimetype || '').toLowerCase();
    const allowedExt = ALLOWED_MEDIA_MIMES[mime];
    if (!allowedExt) {
      throw new BadRequestException(
        `Tipo de archivo no permitido (${mime || 'desconocido'}). Solo imágenes (JPG, PNG, WEBP, GIF) o videos (MP4, WEBM, MOV).`,
      );
    }

    const isVideo = mime.startsWith('video/');
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.buffer.length > maxBytes) {
      throw new BadRequestException(
        `El archivo excede el límite permitido (${isVideo ? '35 MB' : '15 MB'}).`,
      );
    }

    let finalBuffer = file.buffer;
    let finalExt = allowedExt;
    let finalMime = mime;

    if (!isVideo) {
      const optimized = await this.optimizeImageBuffer(file.buffer, mime);
      finalBuffer = optimized.buffer;
      finalExt = optimized.ext;
      finalMime = optimized.mimeType;
    }

    const safeTenant = this.sanitizeSegment(tenantId);
    const uploadDir = path.resolve(process.cwd(), 'uploads', 'tenants', safeTenant, category);
    this.ensureDir(uploadDir);

    const filename = `${uuidv4()}.${finalExt}`;
    const targetPath = path.join(uploadDir, filename);
    fs.writeFileSync(targetPath, finalBuffer);

    const relativeUrl = `/uploads/tenants/${safeTenant}/${category}/${filename}`;
    const r2Key = `uploads/tenants/${safeTenant}/${category}/${filename}`;

    // Replicación asíncrona a Cloudflare R2 (no bloquea la respuesta)
    this.queueService
      .enqueueR2MediaSync({ localPath: targetPath, r2Key, contentType: finalMime })
      .catch(() => {});

    return {
      url: this.buildPublicUrl(relativeUrl),
      mimeType: finalMime,
      size: finalBuffer.length,
    };
  }
}
