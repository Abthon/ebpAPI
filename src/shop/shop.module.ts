import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shop } from '../common/entities/shop.entity';
import { ShopController } from './shop.controller';
import { ShopService } from './shop.service';
import { LoggerModule } from '../logger/logger.module';
import { EmailModule } from 'src/email/email.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Shop]),
    LoggerModule,
    EmailModule,
    forwardRef(()=> AuthModule)
  ],
  controllers: [ShopController],
  providers: [ShopService],
  exports: [ShopService]
})
export class ShopModule {} 