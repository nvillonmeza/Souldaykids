import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { MessagingService } from '../services/messaging.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@Controller('messaging')
@UseGuards(JwtAuthGuard)
export class MessagingController {
  constructor(private readonly msgService: MessagingService) {}

  @Get('conversations')
  getConversations(@CurrentTenant() tenant: any, @Req() req: any) {
    return this.msgService.getConversations(tenant.id, req.user.userId);
  }

  @Get('conversations/:id/messages')
  getMessages(
    @Param('id') id: string,
    @CurrentTenant() tenant: any,
    @Req() req: any,
  ) {
    return this.msgService.getMessages(tenant.id, req.user.userId, id);
  }

  @Post('conversations')
  startConversation(
    @Body() body: any,
    @CurrentTenant() tenant: any,
    @Req() req: any,
  ) {
    return this.msgService.createConversation(tenant.id, req.user.userId, body);
  }

  @Post('messages')
  sendMessage(
    @Body() body: any,
    @CurrentTenant() tenant: any,
    @Req() req: any,
  ) {
    return this.msgService.sendMessage(
      tenant.id,
      req.user.userId,
      body.conversationId,
      body.content,
    );
  }
}
