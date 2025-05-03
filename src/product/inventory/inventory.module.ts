import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventory } from '../../common/entities/inventory.entity';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { LoggerModule } from '../../logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inventory, Product, Variant]),
    LoggerModule
  ],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService]
})
export class InventoryModule {}
