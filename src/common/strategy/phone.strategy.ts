import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { AuthService } from '../../auth/auth.service';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserTypes } from '../constants';

@Injectable()
export class PhoneStrategy extends PassportStrategy(
  Strategy,
  'phone',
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

  async validate(req: any, phoneNumber: string, otp: string) {

    const { firebaseToken } = req.body;

    // Check if firebaseToken exists
    if (!firebaseToken) {
      throw new BadRequestException('Firebase token is required.');
    }
    
    const user = await this.authService.verifyByPhoneNumber(phoneNumber, otp, UserTypes.USER)
    
    if (!user) throw new UnauthorizedException('Invalid Phone number or OTP');
    else return user;
  }
}

@Injectable()
export class PhoneLoginStrategy extends PassportStrategy(
  Strategy,
  'phone-login',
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

  async validate(req: any, phoneNumber: string, otp: string) {

    const { firebaseToken } = req.body;

    // Check if firebaseToken exists
    if (!firebaseToken) {
      throw new BadRequestException('Firebase token is required.');
    }
    
    const user = await this.authService.loginUser(phoneNumber, otp, firebaseToken)
    
    if (!user) throw new UnauthorizedException('Invalid Phone number or OTP');
    else return user;
  }
}