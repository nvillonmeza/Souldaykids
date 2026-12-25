import { 
    Controller, Get, Post, Body, Query, Param, 
    UseGuards, Request, NotFoundException, BadRequestException 
} from '@nestjs/common';
import { EmailProviderService } from '../services/email-provider.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { PrismaService } from '../../database/prisma.service';

@Controller('intranet/mail')
@UseGuards(JwtAuthGuard)
export class EmailsController {
    constructor(
        private readonly emailProvider: EmailProviderService,
        private readonly prisma: PrismaService
    ) {}

    private async getUserMailCredentials(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, mailPassword: true }
        });
        
        if (!user || !user.mailPassword) {
            throw new BadRequestException('Configuración de correo corporativo no encontrada para este usuario.');
        }
        
        return { email: user.email, password: user.mailPassword };
    }

    @Get('folders')
    async listFolders(@Request() req: any) {
        const { email, password } = await this.getUserMailCredentials(req.user.id);
        return this.emailProvider.listFolders(email, password);
    }

    @Get('messages')
    async listMessages(
        @Request() req: any, 
        @Query('folder') folder?: string,
        @Query('limit') limit?: number
    ) {
        const { email, password } = await this.getUserMailCredentials(req.user.id);
        return this.emailProvider.listMessages(email, password, folder, limit ? Number(limit) : 20);
    }

    @Get('messages/:uid')
    async getMessage(
        @Request() req: any, 
        @Param('uid') uid: string,
        @Query('folder') folder?: string
    ) {
        const { email, password } = await this.getUserMailCredentials(req.user.id);
        const msg = await this.emailProvider.getMessage(email, password, uid, folder);
        if (!msg) throw new NotFoundException('Mensaje no encontrado.');
        return msg;
    }

    @Post('send')
    async sendEmail(@Request() req: any, @Body() data: { to: string; subject: string; content: string }) {
        const { email, password } = await this.getUserMailCredentials(req.user.id);
        return this.emailProvider.sendEmail(email, password, {
            to: data.to,
            subject: data.subject,
            html: data.content
        });
    }
}
