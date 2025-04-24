import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../common/entities/product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ShopModule } from '../shop/shop.module';
import { LoggerModule } from '../logger/logger.module';
import { ProductPicture } from 'src/common/entities/product_picture.entity';
import { FileDraft } from 'src/common/entities/file_draft.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product ,ProductPicture,FileDraft]),
    ShopModule,
    LoggerModule
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService]
})
export class ProductModule {} 