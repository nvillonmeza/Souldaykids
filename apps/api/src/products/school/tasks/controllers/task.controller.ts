import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { CreateTaskDto } from '../dto/create-task.dto';
import { JwtAuthGuard } from '@core/auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';

@Controller('academic-tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  create(@CurrentTenant() tenant: any, @Body() dto: CreateTaskDto) {
    return this.taskService.create(tenant.id, dto);
  }

  @Get()
  findAll(
    @CurrentTenant() tenant: any,
    @Query('courseSubjectId') courseSubjectId?: string,
  ) {
    if (courseSubjectId) {
      return this.taskService.findByCourseSubject(tenant.id, courseSubjectId);
    }
    return this.taskService.findAll(tenant.id);
  }

  @Delete(':id')
  remove(@CurrentTenant() tenant: any, @Param('id') id: string) {
    return this.taskService.delete(tenant.id, id);
  }
}
