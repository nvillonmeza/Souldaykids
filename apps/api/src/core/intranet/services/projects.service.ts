import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ProjectsService {
    constructor(private prisma: PrismaService) {}

    async listProjects(tenantId: string) {
        return this.prisma.project.findMany({
            where: { tenantId },
            include: {
                manager: {
                    select: { id: true, fullName: true, avatarUrl: true }
                },
                _count: {
                    select: { tasks: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async createProject(tenantId: string, data: any) {
        const { startDate, endDate, managerId, ...rest } = data;
        const payload: any = { ...rest, tenantId };
        
        if (startDate) payload.startDate = new Date(startDate);
        if (endDate) payload.endDate = new Date(endDate);
        if (managerId) payload.managerId = managerId;

        return this.prisma.project.create({
            data: payload
        });
    }

    async updateProject(id: string, data: any) {
        const { startDate, endDate, managerId, ...rest } = data;
        const payload: any = { ...rest };
        
        if (startDate) payload.startDate = new Date(startDate);
        else payload.startDate = null;

        if (endDate) payload.endDate = new Date(endDate);
        else payload.endDate = null;

        if (managerId) payload.managerId = managerId;
        else payload.managerId = null;

        return this.prisma.project.update({
            where: { id },
            data: payload
        });
    }

    async deleteProject(id: string) {
        // Eliminar tareas asociadas primero
        await this.prisma.projectTask.deleteMany({
            where: { projectId: id }
        });
        return this.prisma.project.delete({
            where: { id }
        });
    }
}
