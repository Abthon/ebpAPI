import { Injectable } from '@nestjs/common';
import { Neo4jService } from './neo4j.service';
import { LoggerService } from 'src/logger/logger.service';
import { ConfigService } from '@nestjs/config';
import { ProductWithActionNode, SessionNode } from './_nodes';
import { CoViewedEdge, SessionToProductEdge } from './_edges';

@Injectable()
export class RecommenderService {

    constructor(
        private readonly njService: Neo4jService,
        private readonly logger: LoggerService,
        private readonly configService: ConfigService,
    ) {}    

    // !Model: 
    // !(:User)-[:STARTED]->(:Session)-[:ACTION]->(:Product)

    // Create Session Node
    async createSession(session: SessionNode) {
    // TODO: Enforce uniqueness using contraints
    // CREATE CONSTRAINT session_id_unique IF NOT EXISTS
    // FOR (s:Session)
    // REQUIRE s.id IS UNIQUE;
    //  you’re using MERGE like this:
    // MERGE (s:Session {id: $id})
    // and the id is the same across users, you’ll get the same session reused — as you've already seen.
    // If you use CREATE, Neo4j will throw an error if a session with the same id already exists, thanks to the uniqueness constraint — which is what you likely want to prevent accidental reuse.
    const query = `
    MERGE (u:User {id: $user}) 
    MERGE (s:Session {sessionId: $sessionId})
    SET s.timestamp = $timestamp

    MERGE (u)-[:STARTED]->(s)
    `
    const params: SessionNode = { sessionId: session.sessionId, user:session.user, timestamp: Date.now().toString() };
    return await this.njService.runQuery(query, params);

    }

    async createProductWithAction(product: ProductWithActionNode) {
    
        await this.createSession({
            sessionId: product.sessionId,
            user: product.user,
            timestamp: Date.now().toString(),
        })

        const query = `
        MERGE (p:Product {id: $id})
        MERGE (s:Session {id: $sessionId})
        MERGE (s)-[r:${product.action}]->(p)
        SET r.timestamp = $timestamp
        `;

        const params: ProductWithActionNode = { id: product.id, sessionId: product.sessionId, timestamp: Date.now().toString() };   
        return await this.njService.runQuery(query, params);
    }

    // Create Session-to-Product Relationship
    async createSessionToProductEdge(sessionId: string, productId: string, edge: SessionToProductEdge) {
    const query = `
        MATCH (s:Session {id: $sessionId})
        MATCH (p:Product {id: $productId})
        MERGE (s)-[r:VIEWED_AT]->(p)
        SET r.timestamp = $timestamp
    `;
    const params = { sessionId, productId, timestamp: edge.timestamp };
    return await this.njService.runQuery(query, params);
    }

    // Create Co-Viewed Relationship between Products
    async createCoViewedEdge(productId1: string, productId2: string, edge: CoViewedEdge) {
    const query = `
        MATCH (p1:Product {id: $productId1})
        MATCH (p2:Product {id: $productId2})
        MERGE (p1)-[r:CO_VIEWED]->(p2)
        SET r.count = $count
    `;
    const params = { productId1, productId2, count: edge.count };
    return await this.njService.runQuery(query, params);
    }
}

// }
