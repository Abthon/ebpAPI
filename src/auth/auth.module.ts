import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

import { JwtModule } from '@nestjs/jwt';


import * as jwtRereshStrategies from 'src/common/strategy/jwt-refresh.strategy';
import * as jwtStrategies from 'src/common/strategy/jwt.strategy';
import {AdminJwtStrategy, UserJwtStrategy} from 'src/common/strategy/jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { UserModule } from 'src/user/user.module';
import { AdminModule } from 'src/admin/admin.module';
import { PhoneLoginStrategy, PhoneStrategy } from 'src/common/strategy/phone.strategy';
import { SmsModule } from 'src/sms/sms.module';
import { PhoneOtpStrategy } from 'src/common/strategy/phone.otp.strategy';
import { EmailPwdStrategy, EmailStrategy } from 'src/common/strategy/email.strategy';
import { EmailModule } from 'src/email/email.module';


@Module({
  imports: [
    JwtModule
    ,PassportModule
    ,UserModule
    ,AdminModule
    ,AuthModule
    ,SmsModule
    ,EmailModule
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PhoneStrategy,
    EmailStrategy,
    EmailPwdStrategy,
    PhoneLoginStrategy,
    PhoneOtpStrategy,
    AdminJwtStrategy, UserJwtStrategy,
    // ...Object.values(jwtStrategies),
    ...Object.values(jwtRereshStrategies), 
  ],
  exports: [AuthService]
})
export class AuthModule {}
