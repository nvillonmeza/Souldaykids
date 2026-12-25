import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ProjectsService } from '../services/projects.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('intranet/projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) {}

    @Get()
    listProjects(@CurrentTenant() tenant: any) {
        return this.projectsService.listProjects(tenant.id);
    }

    @Post()
    createProject(@CurrentTenant() tenant: any, @Body() data: any) {
        return this.projectsService.createProject(tenant.id, data);
    }

    @Put(':id')
    updateProject(@Param('id') id: string, @Body() data: any) {
        return this.projectsService.updateProject(id, data);
    }

    @Delete(':id')
    deleteProject(@Param('id') id: string) {
        return this.projectsService.deleteProject(id);
    }
}
