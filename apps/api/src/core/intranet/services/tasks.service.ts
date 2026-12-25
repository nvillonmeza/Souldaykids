import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ProjectTaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
    constructor(private prisma: PrismaService) {}

    async listTasks(tenantId: string, projectId?: string) {
        return this.prisma.projectTask.findMany({
            where: { 
                tenantId,
                ...(projectId ? { projectId } : {})
            },
            include: {
                assignee: {
                    select: { id: true, fullName: true, avatarUrl: true }
                },
                project: {
                    select: { id: true, title: true }
                },
                creator: {
                    select: { id: true, fullName: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async createTask(tenantId: string, creatorId: string, data: any) {
        const { dueDate, assigneeId, ...rest } = data;
        const payload: any = { ...rest, tenantId, creatorId };

        if (dueDate) payload.dueDate = new Date(dueDate);
        if (assigneeId) payload.assigneeId = assigneeId;

        return this.prisma.projectTask.create({
            data: payload
        });
    }

    async updateTaskStatus(taskId: string, status: ProjectTaskStatus) {
        return this.prisma.projectTask.update({
            where: { id: taskId },
            data: { status }
        });
    }

    async updateTask(taskId: string, data: any) {
        const { dueDate, assigneeId, ...rest } = data;
        const payload: any = { ...rest };

        if (dueDate) payload.dueDate = new Date(dueDate);
        else payload.dueDate = null;

        if (assigneeId) payload.assigneeId = assigneeId;
        else payload.assigneeId = null;

        return this.prisma.projectTask.update({
            where: { id: taskId },
            data: payload
        });
    }

    async deleteTask(taskId: string) {
        return this.prisma.projectTask.delete({
            where: { id: taskId }
        });
    }
}
