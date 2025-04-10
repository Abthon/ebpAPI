import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { AuthService } from '../../auth/auth.service';
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UserTypes } from '../constants';

@Injectable()
export class PhoneOtpStrategy extends PassportStrategy(
  Strategy,
  'phoneotp',
) {
  constructor(
    private readonly authService: AuthService
  ) {
    super({
      usernameField: 'phoneNumber',
      passwordField: 'otp',
      passReqToCallback: true, // Enable passing request to the validate method
    });
  }
  async validate(req: any, phoneNumber: string) {
  
    const repo = await this.authService.getRepo(UserTypes.USER)
  
    const user = await repo.findOne({ where: { phoneNumber } });
  
    if(!user) throw new NotFoundException('User not found'); 
  
    else return user;
  
  }
}