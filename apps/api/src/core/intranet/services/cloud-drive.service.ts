import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CloudDriveService {
    private readonly storageRoot = path.resolve(process.cwd(), 'uploads/tenants');

    constructor(private prisma: PrismaService) {
        if (!fs.existsSync(this.storageRoot)) {
            fs.mkdirSync(this.storageRoot, { recursive: true });
        }
    }

    async getContents(tenantId: string, folderId: string | null = null) {
        const folders = await this.prisma.intranetFolder.findMany({
            where: { tenantId, parentId: folderId },
            orderBy: { name: 'asc' },
        });

        const files = await this.prisma.intranetFile.findMany({
            where: { tenantId, folderId },
            orderBy: { name: 'asc' },
            include: {
                owner: { select: { id: true, fullName: true, email: true } },
            },
        });

        let currentFolder: any = null;
        if (folderId) {
            currentFolder = await this.prisma.intranetFolder.findUnique({
                where: { id: folderId },
                include: { parent: true },
            });
            if (!currentFolder || currentFolder.tenantId !== tenantId) {
                throw new NotFoundException('Folder not found');
            }
        }

        return {
            currentFolder,
            folders,
            files,
        };
    }

    async createFolder(tenantId: string, name: string, parentId: string | null = null) {
        // Check if parent folder belongs to tenant
        if (parentId) {
            const parent = await this.prisma.intranetFolder.findUnique({
                where: { id: parentId },
            });
            if (!parent || parent.tenantId !== tenantId) {
                throw new BadRequestException('Invalid parent folder');
            }
        }

        return this.prisma.intranetFolder.create({
            data: {
                name,
                tenantId,
                parentId,
            },
        });
    }

    async uploadFile(
        tenantId: string,
        ownerId: string,
        file: Express.Multer.File,
        folderId: string | null = null,
    ) {
        // Validate folder
        if (folderId) {
            const folder = await this.prisma.intranetFolder.findUnique({
                where: { id: folderId },
            });
            if (!folder || folder.tenantId !== tenantId) {
                throw new BadRequestException('Invalid folder');
            }
        }

        // Physical storage
        const tenantDir = path.join(this.storageRoot, tenantId);
        if (!fs.existsSync(tenantDir)) {
            fs.mkdirSync(tenantDir, { recursive: true });
        }

        const fileExt = path.extname(file.originalname);
        const fileNameOnDisk = `${uuidv4()}${fileExt}`;
        const filePath = path.join(tenantDir, fileNameOnDisk);

        fs.writeFileSync(filePath, file.buffer);

        // Database record
        return this.prisma.intranetFile.create({
            data: {
                name: file.originalname,
                tenantId,
                folderId,
                ownerId,
                size: file.size,
                mimeType: file.mimetype,
                url: `/uploads/tenants/${tenantId}/${fileNameOnDisk}`,
            },
        });
    }

    async deleteFile(tenantId: string, fileId: string) {
        const file = await this.prisma.intranetFile.findUnique({
            where: { id: fileId },
        });

        if (!file || file.tenantId !== tenantId) {
            throw new NotFoundException('File not found');
        }

        // Delete record
        await this.prisma.intranetFile.delete({ where: { id: fileId } });

        // Physical delete (optional, depends on policy)
        const physicalPath = path.resolve(process.cwd(), file.url.startsWith('/') ? file.url.substring(1) : file.url);
        if (fs.existsSync(physicalPath)) {
            try {
                fs.unlinkSync(physicalPath);
            } catch (e) {
                console.error('Error deleting physical file:', e);
            }
        }

        return { success: true };
    }

    async deleteFolder(tenantId: string, folderId: string) {
        const folder = await this.prisma.intranetFolder.findUnique({
            where: { id: folderId },
            include: { children: true, files: true },
        });

        if (!folder || folder.tenantId !== tenantId) {
            throw new NotFoundException('Folder not found');
        }

        if (folder.children.length > 0 || folder.files.length > 0) {
            throw new BadRequestException('Folder is not empty');
        }

        await this.prisma.intranetFolder.delete({ where: { id: folderId } });

        return { success: true };
    }
}
