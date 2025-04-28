import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../common/entities/product.entity';
import { Group } from '../common/entities/group.entity';
import { Option } from '../common/entities/option.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ShopModule } from '../shop/shop.module';
import { LoggerModule } from '../logger/logger.module';
import { Variant } from 'src/common/entities/variant.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Group, Option, Variant]),
    ShopModule,
    LoggerModule
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService]
})
export class ProductModule {} 