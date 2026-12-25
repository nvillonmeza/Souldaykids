import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { AuthService } from './auth.service';
import axios from 'axios';

@Injectable()
export class MailcowStrategy extends PassportStrategy(Strategy, 'mailcow') {
  constructor(private authService: AuthService) {
    super({
      authorizationURL: 'https://mail.souldaykids.com/oauth/authorize',
      tokenURL: 'https://mail.souldaykids.com/oauth/token',
      clientID: 'soulday-intranet',
      clientSecret: '3561b395be91d6800e5fec5e08de995efc2db45f',
      callbackURL: 'https://souldaykids.com/api-backoffice/auth/mailcow/callback',
      scope: 'profile',
    });
  }

  async userProfile(accessToken: string, done: (err?: Error | null, profile?: any) => void) {
    try {
      const { data } = await axios.get('https://mail.souldaykids.com/api/v1/get/profile', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      
      // Mailcow profile structure usually has 'username' (which is the email) and possibly 'full_name'
      const profile = {
        email: data.username,
        fullName: data.full_name || data.username.split('@')[0],
      };
      done(null, profile);
    } catch (err) {
      done(err as Error);
    }
  }

  async validate(accessToken: string, refreshToken: string, profile: any): Promise<any> {
    const user = await this.authService.validateOrCreateOAuthUser(profile);
    return user;
  }
}
