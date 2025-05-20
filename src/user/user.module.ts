import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User } from 'src/common/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopModule } from 'src/shop/shop.module';
import { CartModule } from 'src/cart/cart.module';
import { WishlistModule } from 'src/wishlist/wishlist.module';
import { CheckoutModule } from 'src/checkout/checkout.module';
import { RecommenderModule } from 'src/recommender/recommender.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User])
    ,ShopModule  
    ,CartModule
    ,WishlistModule
    ,CheckoutModule
    ,RecommenderModule
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
