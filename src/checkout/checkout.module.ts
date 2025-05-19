import { Module } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CheckoutController } from './checkout.controller';
import { LoggerModule } from 'src/logger/logger.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Checkout } from 'src/common/entities/checkout.entity';
import { CheckoutItem } from 'src/common/entities/checkout_item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Checkout, CheckoutItem]),
    LoggerModule,
  ],  
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
