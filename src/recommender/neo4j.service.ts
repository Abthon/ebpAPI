import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j, { Driver, Session, Result } from 'neo4j-driver';
import { LoggerService } from 'src/logger/logger.service';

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

  private getSession(): Session {
    return this.driver.session();
  }

  async runQuery(cypher: string, params: Record<string, any> = {}): Promise<Result> {
   try { 
      const session = this.getSession();

      try {
        const result = await session.run(cypher, params);
        return result;
        // return result.records.map(record => record.toObject());
      } catch (error) {
        this.logger.error('Error running Cypher query:', error);
        throw new Error('Failed to execute Cypher query');
      } finally {
        await session.close(); // Always close the session after the query
      }
    }
    catch (error) {
      this.logger.error('Error in Neo4jService:', error);
      throw new Error('Failed to run query');
    }
  }

    private async setupConstraints() {
    this.logger.log('Applying Neo4j constraints...');
    const constraints = [
      `
        CREATE CONSTRAINT session_user_unique IF NOT EXISTS
        FOR (s:Session)
        REQUIRE (s.sessionId, s.userId) IS UNIQUE
      `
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
