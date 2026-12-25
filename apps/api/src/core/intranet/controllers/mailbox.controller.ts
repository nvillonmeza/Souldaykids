import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
    Query,
    Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { MailboxService } from '../services/mailbox.service';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import type { Tenant } from '@prisma/client';
import { MailStatus } from '@prisma/client';

@Controller('intranet/mailbox')
@UseGuards(JwtAuthGuard)
export class MailboxController {
    constructor(private readonly mailboxService: MailboxService) { }

    @Get('inbox')
    async getInbox(
        @Request() req: any,
        @CurrentTenant() tenant: Tenant,
        @Query('search') search?: string,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
    ) {
        return this.mailboxService.getInbox(req.user.id, tenant.id, {
            search,
            limit: limit ? Number(limit) : 20,
            offset: offset ? Number(offset) : 0,
        });
    }

    @Get('list-users')
    async listUsers(@CurrentTenant() tenant: Tenant, @Query('search') search?: string) {
        return this.mailboxService.listTenantUsers(tenant.id, search);
    }

    @Get('outbox')
    async getOutbox(
        @Request() req: any,
        @CurrentTenant() tenant: Tenant,
        @Query('search') search?: string,
        @Query('limit') limit?: number,
        @Query('offset') offset?: number,
    ) {
        return this.mailboxService.getOutbox(req.user.id, tenant.id, {
            search,
            limit: limit ? Number(limit) : 20,
            offset: offset ? Number(offset) : 0,
        });
    }

    @Get('unread-count')
    async getUnreadCount(@Request() req: any, @CurrentTenant() tenant: Tenant) {
        const count = await this.mailboxService.getUnreadCount(req.user.id, tenant.id);
        return { unreadCount: count };
    }

    @Post('send')
    async sendMail(
        @Request() req: any,
        @CurrentTenant() tenant: Tenant,
        @Body('subject') subject: string,
        @Body('content') content: string,
        @Body('recipientIds') recipientIds: string[],
        @Body('status') status?: MailStatus,
    ) {
        return this.mailboxService.sendMail(
            tenant.id,
            req.user.id,
            subject,
            content,
            recipientIds,
            status || MailStatus.SENT,
        );
    }

    @Patch('read/:mailId')
    async markAsRead(@Request() req: any, @Param('mailId') mailId: string) {
        return this.mailboxService.markAsRead(req.user.id, mailId);
    }

    @Patch('star/:mailId')
    async toggleStar(@Request() req: any, @Param('mailId') mailId: string) {
        return this.mailboxService.toggleStar(req.user.id, mailId);
    }

    @Delete(':mailId')
    async deleteMail(@Request() req: any, @Param('mailId') mailId: string) {
        return this.mailboxService.deleteMail(req.user.id, mailId);
    }
}
