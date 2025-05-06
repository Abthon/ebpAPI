import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Combination } from '../../common/entities/combination.entity';
import { Option } from '../../common/entities/option.entity';
import { Variant } from '../../common/entities/variant.entity';
import { CombinationController } from './combination.controller';
import { CombinationService } from './combination.service';
import { LoggerModule } from '../../logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Combination, Option, Variant]),
    LoggerModule
  ],
  controllers: [CombinationController],
  providers: [CombinationService],
  exports: [CombinationService]
})
export class CombinationModule {}
