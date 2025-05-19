import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { LoggerModule } from '../logger/logger.module';
import { CartModule } from '../cart/cart.module';
import { RecommenderModule } from 'src/recommender/recommender.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Wishlist, Product, Variant]),
    LoggerModule,
    CartModule,
    RecommenderModule
  ],
  controllers: [WishlistController],
  providers: [WishlistService],
  exports: [WishlistService]
})
export class WishlistModule {}
