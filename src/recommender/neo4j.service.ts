import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j, { Driver, Session, Result } from 'neo4j-driver';
import { LoggerService } from 'src/logger/logger.service';
import SessionUserUniqueContraintCypher from './cypher/constraints/SessionUserUniqueContraint.cypher';

@Injectable()
export class Neo4jService implements OnModuleInit, OnModuleDestroy {
  
  private driver: Driver;
  
  constructor(
      private readonly logger: LoggerService,
      private configService: ConfigService
    ){
    
    this.driver = neo4j.driver(
      this.configService.getOrThrow<string>("NEO4J_URI"),
      neo4j.auth.basic(
        this.configService.getOrThrow<string>("NEO4J_USER"),
        this.configService.getOrThrow<string>('NEO4J_PASSWORD')
      )
    );
  }

  async onModuleInit() {
    this.logger.log('Neo4j driver initialized');
    await this.setupConstraints();
  }

  onModuleDestroy() {
    return this.driver.close();
  }

  private async getSession(): Promise<Session> {
    return this.driver.session();
  }

  async runQuery(cypher: string, params: Record<string, any> = {}): Promise<Result> {
   try { 
     const session = await this.getSession();
     try {
        return await session.run(cypher, params);
      } catch (error) {
        this.logger.error('Error running Cypher query:', error);
        throw error;
        throw new Error('Failed to execute Cypher query');
      } finally {
        await session.close(); // Always close the session after the query
      }
    }
    catch (error) {
      this.logger.error('Error in Neo4jService:', error);
      throw error;
    }
  }

    private async setupConstraints() {
    this.logger.log('Applying Neo4j constraints...');
    const constraints = [
      SessionUserUniqueContraintCypher(),
    ];

    for (const cypher of constraints) {
      try {
        await this.runQuery(cypher);
        this.logger.log(`Applied constraint: ${cypher.trim().split('\n')[1].trim()}`);
      } catch (error) {
        this.logger.error('Failed to apply constraint:', error);
      }
    }
  }
}
