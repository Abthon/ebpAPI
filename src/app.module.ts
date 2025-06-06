import { forwardRef, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './db/db.module';
import { LoggerModule } from './logger/logger.module';
import { ConfigModule } from '@nestjs/config';
import { LoggingInterceptor } from './common/interceptors/logger.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { AdminModule } from './admin/admin.module';
import { SmsModule } from './sms/sms.module';
import { EmailModule } from './email/email.module';
import { ShopModule } from './shop/shop.module';
import { ProductModule } from './product/product.module';
import { CategoryModule } from './category/category.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { FileDraftModule } from './file_draft/file_draft.module';
import { OptionModule } from './product/option/option.module';
import { CombinationModule } from './product/combination/combination.module';
import { InventoryModule } from './product/inventory/inventory.module';
import { CartModule } from './cart/cart.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { VariantModule } from './product/variant/variant.module';
import { RecommenderModule } from './recommender/recommender.module';
import { TagModule } from './product/tag/tag.module';
import { WarrantyModule } from './product/warranty/warranty.module';
import { GroupModule } from './product/group/group.module';
import { CheckoutModule } from './checkout/checkout.module';
import { RecommenderModule } from './recommender/recommender.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env`,
        `.env${process.env.NODE_ENV || ''}`, // Load environment-specific variables
      ]
    }),
    DatabaseModule,    
    LoggerModule.forRoot(), 
    AuthModule,
    UserModule,
    AdminModule,
    SmsModule,
    EmailModule,
    ShopModule,
    ProductModule,
    CategoryModule,
    AnnouncementModule,
    FileDraftModule,
    OptionModule,
    CombinationModule,
    InventoryModule,
    CartModule,
    WishlistModule,
    VariantModule,
    RecommenderModule,
    TagModule,
    WarrantyModule,
    GroupModule,
    CheckoutModule
  ],
  controllers: [AppController],
  providers: [AppService,    {
    provide: APP_INTERCEPTOR,
    useClass: LoggingInterceptor,
  },
],
})
export class AppModule {}
