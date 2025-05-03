import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Option } from '../../common/entities/option.entity';
import { Group } from '../../common/entities/group.entity';
import { Combination } from '../../common/entities/combination.entity';
import { OptionController } from './option.controller';
import { OptionService } from './option.service';
import { LoggerModule } from '../../logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Option, Group, Combination]),
    LoggerModule
  ],
  controllers: [OptionController],
  providers: [OptionService],
  exports: [OptionService]
})
export class OptionModule {}
