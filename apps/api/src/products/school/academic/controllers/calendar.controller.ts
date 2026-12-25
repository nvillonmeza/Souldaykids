import { Controller, Get, Post, Body, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { CalendarService } from '../services/calendar.service';

@Controller('academic/calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get()
  async findAll(@Request() req) {
    return this.calendarService.findAll(req.tenant.id);
  }

  @Post()
  async create(@Request() req, @Body() data: any) {
    return this.calendarService.create(req.tenant.id, data);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    return this.calendarService.delete(req.tenant.id, id);
  }
}
