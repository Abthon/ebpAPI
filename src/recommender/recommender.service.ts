import { Injectable } from '@nestjs/common';
import { Neo4jService } from './neo4j.service';
import { LoggerService } from 'src/logger/logger.service';
import { ConfigService } from '@nestjs/config';
import { ProductWithActionNodeDto, SessionNodeDto } from './_nodes';
import { Product } from 'src/common/entities/product.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import createProductWithActionCypher from './cypher/createProductWithAction.cypher';
import createOrReturnSessionCypher from './cypher/createOrReturnSession.cypher';
import calculateProductCoOccurrenceCypher from './cypher/calculateProductCoOccurrence.cypher';
import relatedCypher from './cypher/related.cypher';
import recommendCypher from './cypher/recommend.cypher';
import trendingCypher from './cypher/trending.cypher';
@Injectable()
export class RecommenderService {

    constructor(
        private readonly njService: Neo4jService,
        private readonly logger: LoggerService,
        private readonly configService: ConfigService,
        @InjectRepository(Product)
        private productRepo: Repository<Product>
    ) {}    

    // !Model: 
    // !(:User)-[:STARTED]->(:Session)-[:ACTION]->(:Product)

    // Create Session Node
    async createOrReturnSession(session: SessionNodeDto) {

        session = await SessionNodeDto.validate(session);
        const query = createOrReturnSessionCypher();
        const params: SessionNodeDto = { 
            sessionId: session.sessionId, 
            userId:session.userId, 
            timestamp: session.timestamp
        };
        try{
            const result = await this.njService.runQuery(query, params);
            const record = result.records?.[0];
            // console.log({record})
            return record?.get('s').properties;
        }
        catch(error) {
            this.logger.error("Failed to creare a session")
            // throw new Error('Session creation failed'); 
            throw error;
        }
    }

    async createProductWithAction(product: ProductWithActionNodeDto) {
    
        try {
            this.logger.log("Creating product with action");
            product = await ProductWithActionNodeDto.validate(product);

            const result = await this.createOrReturnSession({
            sessionId: product.sessionId,
            userId: product.userId,
            timestamp: product.timestamp,
            }) 
            
            const data: ProductWithActionNodeDto = {
                userId: product.userId,
                productId: product?.productId, 
                isVariant: !!product?.isVariant,
                sessionId: result.sessionId, 
                timestamp: product.timestamp,
                action: product.action
            };
            const param = await ProductWithActionNodeDto.validate(data)
    
            this.logger.log("Created product with action");
            return await this.njService.runQuery(
                await createProductWithActionCypher({action:product.action}), 
                param
            );
        }
        catch(e){
            await this.logger.error("Failed to create product with action", e)
        }
    }

    async calculateProductCoOccurrence() {
        try {
            // This query aggregates all product pairs appearing in the same session
            const query = calculateProductCoOccurrenceCypher()
            //Update co-occurrence across all sessions
            await this.njService.runQuery(query, {});
        } catch (e) {
            this.logger.error("Failed to calculate product co-occurrence", e);
            // throw new Error(e.message);
            throw e;
        }
    }

    async related(productId: string){
        try{
            const query = relatedCypher();
            const params = {
                productId: productId
            }
            console.log({productId})
            const result = await this.njService.runQuery(query, params);
            const related = result.records.map(record => record.get('recommendedProduct'));

            return await this._enrichProductList(related);

        }
        catch(e){
            throw e
        }
    }

    async recommend(userId: string){
    try{
        const query = recommendCypher() 
        const params = {
            userId: userId
        }
        const result = await this.njService.runQuery(query, params);
        const recommendations = result.records.map(record => record.get('recommendedProduct'));

        return await this._enrichProductList(recommendations);

    }
    catch(e){
        throw e;
    }
    }

    async trending(){
        try{
            const query = trendingCypher()
            const result = await this.njService.runQuery(query, {});
            const trending = result.records.map(record => record.get('trendingProduct'));

            return await this._enrichProductList(trending);
        }
        catch(e){
            throw e;
        }
    }

    private async _enrichProductList(inputProductIds: any[], minCount = 10): Promise<Product[]> {
        
        const placeholders = inputProductIds.map(() => '?').join(',');
        const params: any[] = [];

        let sql: string;

        if (inputProductIds.length === 0) {
            // Case: No input — just fetch random products
            sql = `
            SELECT * FROM product
            ORDER BY RAND()
            LIMIT ?
            `;
            params.push(minCount);

        } else {
            // Case: Input provided — combine with random fillers
            const fillerCount = Math.max(0, minCount - inputProductIds.length);

            sql = `SELECT * FROM product WHERE id IN (${placeholders})`;
            params.push(...inputProductIds);

            if (fillerCount > 0) {
            sql += `
                UNION
                SELECT * FROM product
                WHERE id NOT IN (${placeholders})
                ORDER BY RAND()
                LIMIT ?
            `;
            params.push(...inputProductIds, fillerCount);
            }
        }
        return await this.productRepo.query(sql, params);
    }
}
