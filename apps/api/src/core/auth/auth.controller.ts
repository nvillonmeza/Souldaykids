import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Get('mailcow')
  @UseGuards(AuthGuard('mailcow'))
  async mailcowAuth(@Request() req: any) {
    // Logic handled by guard
  }

  @Get('mailcow/callback')
  @UseGuards(AuthGuard('mailcow'))
  async mailcowAuthCallback(@Request() req: any, @Res() res: Response) {
    const { access_token } = await this.authService.generateToken(req.user);
    // Redirect to frontend with token
    res.redirect(`https://souldaykids.com/backoffice-soulday/login/callback?token=${access_token}`);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Request() req: any) {
    return req.user;
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('tenant')
  async getTenant(@Request() req: any) {
    return this.authService.getTenantInfo(req.user.userId);
  }
}
