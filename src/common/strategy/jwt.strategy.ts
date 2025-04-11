import { PassportStrategy } from '@nestjs/passport';
import { createJwtStrategy } from '../utils/createJwtStrategy';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';


// import { Injectable, Type } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TokenPayload } from '../constants'; // adjust the path if needed

// export const UserJwtStrategy = createJwtStrategy('user-jwt', 'JWT_ACCESS_TOKEN_SECRET_USER');
// export const AdminJwtStrategy = createJwtStrategy('admin-jwt', 'JWT_ACCESS_TOKEN_SECRET_ADMIN');



@Injectable()
export class AdminJwtStrategy extends PassportStrategy(
  Strategy,
  'admin-jwt'
) {
  constructor(
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET_ADMIN'),
    });
  }

  validate(payload: TokenPayload) {
    return payload;
  }
}

@Injectable()
export class UserJwtStrategy extends PassportStrategy(
  Strategy,
  'user-jwt'
) {
  constructor(
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow('JWT_ACCESS_TOKEN_SECRET_USER'),
    });
  }

  validate(payload: TokenPayload) {
    return payload;
  }
}