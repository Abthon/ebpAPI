import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VariantController } from './variant.controller';
import { VariantService } from './variant.service';
import { LoggerModule } from '../../logger/logger.module';
import { Variant } from 'src/common/entities/variant.entity';
import { RecommenderModule } from 'src/recommender/recommender.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Variant]),
    LoggerModule,
    RecommenderModule
  ],
  controllers: [VariantController],
  providers: [VariantService],
  exports: [VariantService]
})
export class VariantModule {}
