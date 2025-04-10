import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class PhoneLoginAuthGuard extends AuthGuard('phone-login') {}