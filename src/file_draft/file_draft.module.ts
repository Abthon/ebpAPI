import { Module } from '@nestjs/common';
import { FileDraftController } from './file_draft.controller';
import { FileDraftService } from './file_draft.service';
import { FileDraft } from 'src/common/entities/file_draft.entity';
import { LoggerModule } from 'src/logger/logger.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductModule } from 'src/product/product.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FileDraft]),
    LoggerModule,
    ProductModule
  ],
  controllers: [FileDraftController],
  providers: [FileDraftService]
})
export class FileDraftModule {}