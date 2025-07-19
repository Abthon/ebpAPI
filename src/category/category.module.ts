import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../common/entities/category.entity';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { LoggerModule } from '../logger/logger.module';
import { FileDraftModule } from 'src/file_draft/file_draft.module';
import { FileDraft } from 'src/common/entities/file_draft.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, FileDraft]),
    LoggerModule,
  ],
  controllers: [CategoryController],
  providers: [CategoryService],
  exports: [CategoryService]
})
export class CategoryModule {} 