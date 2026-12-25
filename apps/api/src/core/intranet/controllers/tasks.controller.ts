import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TasksService } from '../services/tasks.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('intranet/tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

    @Get()
    listTasks(@CurrentTenant() tenant: any, @Query('projectId') projectId?: string) {
        return this.tasksService.listTasks(tenant.id, projectId);
    }

    @Post()
    createTask(@CurrentTenant() tenant: any, @Request() req: any, @Body() data: any) {
        const creatorId = req.user.id;
        return this.tasksService.createTask(tenant.id, creatorId, data);
    }

    @Put(':id/status')
    updateStatus(@Param('id') id: string, @Body('status') status: any) {
        return this.tasksService.updateTaskStatus(id, status);
    }

    @Put(':id')
    updateTask(@Param('id') id: string, @Body() data: any) {
        return this.tasksService.updateTask(id, data);
    }

    @Delete(':id')
    deleteTask(@Param('id') id: string) {
        return this.tasksService.deleteTask(id);
    }
}
