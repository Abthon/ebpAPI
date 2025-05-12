import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Group } from '../../common/entities/group.entity';
import { GroupService } from './group.service';
import { GroupController } from './group.controller';
import { LoggerModule } from '../../logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Group]),
    LoggerModule
  ],
  controllers: [GroupController],
  providers: [GroupService],
  exports: [GroupService]
})
export class GroupModule {}
