import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../common/entities/product.entity';
import { Group } from '../common/entities/group.entity';
import { Option } from '../common/entities/option.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ShopModule } from '../shop/shop.module';
import { LoggerModule } from '../logger/logger.module';
import { ProductPicture } from 'src/common/entities/product_picture.entity';
import { FileDraft } from 'src/common/entities/file_draft.entity';
import { Variant } from 'src/common/entities/variant.entity';
import { RecommenderModule } from 'src/recommender/recommender.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Group, Option, Variant, ProductPicture, FileDraft]),
    ShopModule,
    LoggerModule,
    RecommenderModule
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService]
})
export class ProductModule {} 