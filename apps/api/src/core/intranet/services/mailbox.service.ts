import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { MailStatus } from '@prisma/client';

@Injectable()
export class MailboxService {
    constructor(private prisma: PrismaService) { }

    async sendMail(
        tenantId: string,
        senderId: string,
        subject: string,
        content: string,
        recipientIds: string[],
        status: MailStatus = MailStatus.SENT,
    ) {
        if (recipientIds.length === 0) {
            throw new BadRequestException('At least one recipient is required');
        }

        return this.prisma.$transaction(async (tx) => {
            const mail = await tx.mail.create({
                data: {
                    tenantId,
                    senderId,
                    subject,
                    content,
                    status,
                },
            });

            if (status === MailStatus.SENT) {
                await tx.mailRecipient.createMany({
                    data: recipientIds.map((userId) => ({
                        mailId: mail.id,
                        userId,
                    })),
                });
            }

            return mail;
        });
    }

    async getInbox(userId: string, tenantId: string, query: { search?: string; limit?: number; offset?: number }) {
        const { search, limit = 20, offset = 0 } = query;

        return this.prisma.mailRecipient.findMany({
            where: {
                userId,
                isDeleted: false,
                mail: {
                    tenantId,
                    status: MailStatus.SENT,
                    OR: search
                        ? [
                            { subject: { contains: search, mode: 'insensitive' } },
                            { content: { contains: search, mode: 'insensitive' } },
                            { sender: { fullName: { contains: search, mode: 'insensitive' } } },
                        ]
                        : undefined,
                },
            },
            include: {
                mail: {
                    include: {
                        sender: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
                    },
                },
            },
            orderBy: { mail: { createdAt: 'desc' } },
            take: limit,
            skip: offset,
        });
    }

    async getOutbox(senderId: string, tenantId: string, query: { search?: string; limit?: number; offset?: number }) {
        const { search, limit = 20, offset = 0 } = query;

        return this.prisma.mail.findMany({
            where: {
                senderId,
                tenantId,
                OR: search
                    ? [
                        { subject: { contains: search, mode: 'insensitive' } },
                        { content: { contains: search, mode: 'insensitive' } },
                    ]
                    : undefined,
            },
            include: {
                recipients: {
                    include: {
                        user: { select: { id: true, fullName: true, email: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });
    }

    async markAsRead(userId: string, mailId: string) {
        const recipient = await this.prisma.mailRecipient.findUnique({
            where: { mailId_userId: { mailId, userId } },
        });

        if (!recipient) throw new NotFoundException('Mail not found');

        return this.prisma.mailRecipient.update({
            where: { mailId_userId: { mailId, userId } },
            data: { isRead: true, readAt: new Date() },
        });
    }

    async toggleStar(userId: string, mailId: string) {
        const recipient = await this.prisma.mailRecipient.findUnique({
            where: { mailId_userId: { mailId, userId } },
        });

        if (!recipient) throw new NotFoundException('Mail not found');

        return this.prisma.mailRecipient.update({
            where: { mailId_userId: { mailId, userId } },
            data: { isStarred: !recipient.isStarred },
        });
    }

    async deleteMail(userId: string, mailId: string) {
        const recipient = await this.prisma.mailRecipient.findUnique({
            where: { mailId_userId: { mailId, userId } },
        });

        if (!recipient) throw new NotFoundException('Mail not found');

        return this.prisma.mailRecipient.update({
            where: { mailId_userId: { mailId, userId } },
            data: { isDeleted: true },
        });
    }

    async getUnreadCount(userId: string, tenantId: string) {
        return this.prisma.mailRecipient.count({
            where: {
                userId,
                isRead: false,
                isDeleted: false,
                mail: {
                    tenantId,
                    status: MailStatus.SENT,
                },
            },
        });
    }

    async listTenantUsers(tenantId: string, search?: string) {
        return this.prisma.user.findMany({
            where: {
                tenantUsers: {
                    some: {
                        tenantId,
                        status: 'ACTIVE',
                    },
                },
                OR: search
                    ? [
                        { email: { contains: search, mode: 'insensitive' } },
                        { fullName: { contains: search, mode: 'insensitive' } },
                    ]
                    : undefined,
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                avatarUrl: true,
            },
            take: 20,
        });
    }
}
