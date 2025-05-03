import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';
import { LoggerModule } from '../logger/logger.module';
import { CartModule } from '../cart/cart.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Wishlist, Product, Variant]),
    LoggerModule,
    CartModule 
  ],
  controllers: [WishlistController],
  providers: [WishlistService],
  exports: [WishlistService]
})
export class WishlistModule {}
