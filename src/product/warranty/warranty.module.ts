import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Warranty } from '../../common/entities/warranty.entity';
import { WarrantyService } from './warranty.service';
import { WarrantyController } from './warranty.controller';
import { LoggerModule } from '../../logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Warranty]),
    LoggerModule
  ],
  controllers: [WarrantyController],
  providers: [WarrantyService],
  exports: [WarrantyService]
})
export class WarrantyModule {}
