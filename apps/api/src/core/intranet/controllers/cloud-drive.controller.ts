import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    UseGuards,
    UploadedFile,
    UseInterceptors,
    Query,
    Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CloudDriveService } from '../services/cloud-drive.service';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import type { Tenant } from '@prisma/client';

@Controller('intranet/cloud-drive')
@UseGuards(JwtAuthGuard)
export class CloudDriveController {
    constructor(private readonly cloudDriveService: CloudDriveService) { }

    @Get('contents')
    async getBrowser(
        @CurrentTenant() tenant: Tenant,
        @Query('folderId') folderId?: string,
    ) {
        return this.cloudDriveService.getContents(tenant.id, folderId || null);
    }

    @Post('folders')
    async createFolder(
        @CurrentTenant() tenant: Tenant,
        @Body('name') name: string,
        @Body('parentId') parentId?: string,
    ) {
        return this.cloudDriveService.createFolder(tenant.id, name, parentId || null);
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @CurrentTenant() tenant: Tenant,
        @Request() req: any,
        @UploadedFile() file: Express.Multer.File,
        @Body('folderId') folderId?: string,
    ) {
        return this.cloudDriveService.uploadFile(
            tenant.id,
            req.user.userId,
            file,
            folderId || null,
        );
    }

    @Delete('files/:id')
    async deleteFile(@CurrentTenant() tenant: Tenant, @Param('id') id: string) {
        return this.cloudDriveService.deleteFile(tenant.id, id);
    }

    @Delete('folders/:id')
    async deleteFolder(@CurrentTenant() tenant: Tenant, @Param('id') id: string) {
        return this.cloudDriveService.deleteFolder(tenant.id, id);
    }
}
