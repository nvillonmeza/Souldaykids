import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MessagingService {
  constructor(private prisma: PrismaService) {}

  async getConversations(tenantId: string, userId: string) {
    return this.prisma.conversation.findMany({
      where: {
        tenantId,
        participants: {
          some: { userId },
        },
      },
      include: {
        student: {
          select: { firstName: true, lastName: true },
        },
        participants: {
          include: {
            user: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getMessages(tenantId: string, userId: string, conversationId: string) {
    // Validate access
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        tenantId,
        participants: { some: { userId } },
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found or access denied');
    }

    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });
  }

  async createConversation(tenantId: string, creatorId: string, data: any) {
    // Logic for checking existing conversation between these 2 users related to this student
    // Simplified: check if there is a conversation for this student with these participants

    // For now, proceed with creation but use connect syntax for safety
    return this.prisma.conversation.create({
      data: {
        tenantId,
        studentId: data.studentId,
        title: data.title,
        participants: {
          create: [{ userId: creatorId }, { userId: data.recipientId }],
        },
      },
    });
  }

  async sendMessage(
    tenantId: string,
    senderId: string,
    conversationId: string,
    content: string,
  ) {
    // Validate participation
    const isParticipant = await this.prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId: senderId,
        conversation: { tenantId },
      },
    });

    if (!isParticipant) {
      throw new ForbiddenException('Access denied');
    }

    const msg = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    // Update conversation timestamp
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return msg;
  }
}
