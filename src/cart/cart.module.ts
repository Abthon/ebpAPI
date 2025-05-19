import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from '../common/entities/cart.entity';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { LoggerModule } from '../logger/logger.module';
import { RecommenderModule } from 'src/recommender/recommender.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cart, Product, Variant]),
    LoggerModule,
    RecommenderModule
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService]
})
export class CartModule {}
