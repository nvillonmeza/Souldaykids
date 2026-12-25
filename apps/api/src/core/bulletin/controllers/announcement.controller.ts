import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AnnouncementService } from '../services/announcement.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('announcements')
@UseGuards(JwtAuthGuard)
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  async create(
    @CurrentTenant() tenant: any,
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.announcementService.create(tenant.id, req.user.userId, body);
  }

  @Get()
  async findAll(@CurrentTenant() tenant: any) {
    return this.announcementService.findAll(tenant.id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentTenant() tenant: any) {
    return this.announcementService.remove(id, tenant.id);
  }
}
