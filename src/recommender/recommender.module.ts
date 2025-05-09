import { Module } from '@nestjs/common';
import { RecommenderService } from './recommender.service';
import { RecommenderController } from './recommender.controller';
import { Neo4jService } from './neo4j.service';

@Module({
  controllers: [RecommenderController],
  providers: [RecommenderService, Neo4jService],
  exports: [RecommenderService, Neo4jService],
})
export class RecommenderModule {}
