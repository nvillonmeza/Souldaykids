import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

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

@Injectable()
export class MediaStorageService {
  private readonly logger = new Logger(MediaStorageService.name);

  private sanitizeSegment(segment: string): string {
    const clean = (segment || 'default').replace(/[^a-zA-Z0-9_-]/g, '');
    return clean || 'default';
  }

  private ensureDir(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Converts a data:image/...;base64,... URI into a persisted file under /uploads/tenants/<tenantId>/<category>/
   * and returns the public relative URL. Already-persisted URLs are returned unchanged.
   */
  saveBase64Image(
    tenantId: string,
    category: 'admissions' | 'daily-logs' | 'avatars',
    value?: string | null,
  ): string | null {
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
    const ext = ALLOWED_IMAGE_MIMES[mime];
    if (!ext) {
      throw new BadRequestException(`Formato de imagen no soportado: ${mime}`);
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0) {
      return null;
    }
    if (buffer.length > MAX_IMAGE_BYTES) {
      throw new BadRequestException('La imagen supera el tamaño máximo permitido (15 MB).');
    }

    const safeTenant = this.sanitizeSegment(tenantId);
    const uploadDir = path.resolve(process.cwd(), 'uploads', 'tenants', safeTenant, category);
    this.ensureDir(uploadDir);

    const filename = `${uuidv4()}.${ext}`;
    const targetPath = path.join(uploadDir, filename);
    fs.writeFileSync(targetPath, buffer);

    this.logger.debug(`Base64 image persisted to /uploads/tenants/${safeTenant}/${category}/${filename} (${buffer.length} bytes)`);
    return `/uploads/tenants/${safeTenant}/${category}/${filename}`;
  }

  /**
   * Validates and stores an uploaded multipart image or video file.
   * Centralized storage boundary ready to swap to S3 / Cloudflare R2.
   */
  saveUploadedFile(
    tenantId: string,
    category: 'daily-logs' | 'admissions',
    file: Express.Multer.File,
  ): { url: string; mimeType: string; size: number } {
    if (!file || !file.buffer) {
      throw new BadRequestException('Archivo requerido.');
    }

    const mime = (file.mimetype || '').toLowerCase();
    const ext = ALLOWED_MEDIA_MIMES[mime];
    if (!ext) {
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

    const safeTenant = this.sanitizeSegment(tenantId);
    const uploadDir = path.resolve(process.cwd(), 'uploads', 'tenants', safeTenant, category);
    this.ensureDir(uploadDir);

    const filename = `${uuidv4()}.${ext}`;
    fs.writeFileSync(path.join(uploadDir, filename), file.buffer);

    return {
      url: `/uploads/tenants/${safeTenant}/${category}/${filename}`,
      mimeType: mime,
      size: file.buffer.length,
    };
  }
}
