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
            return record?.get('s').properties;  // return session node props
        }
        catch(error) {
            this.logger.error("Failed to creare a session")
            // throw new Error('Session creation failed'); 
            throw error;
        }
    }

    async createProductWithAction(product: ProductWithActionNodeDto) {
    
        try {
            product = await ProductWithActionNodeDto.validate(product);

            const result = await this.createOrReturnSession({
            sessionId: product.sessionId,
            userId: product.userId,
            timestamp: product.timestamp,
            }) 

            const query = createProductWithActionCypher({action:product.action})
            
            const data: ProductWithActionNodeDto = {
                userId: product.userId,
                productId: product.productId, 
                sessionId: result.sessionId, 
                timestamp: product.timestamp,
                action: product.action
            };
            const params = await ProductWithActionNodeDto.validate(data)
    
            return await this.njService.runQuery(query, params);
        }
        catch(e){
            this.logger.error("Failed to create product with action", e)
            // throw new Error(e.message)
            throw e;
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
            const recommendations = result.records.map(record => record.get('recommendedProduct'));

            return recommendations;  // return session node props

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
            console.log({userId})
            const result = await this.njService.runQuery(query, params);
            const recommendations = result.records.map(record => record.get('recommendedProduct'));

            return recommendations;  // return session node props

        }
        catch(e){
            throw e;
        }
    }

    async trending(){
        try{
            const query = trendingCypher()

            const result = await this.njService.runQuery(query, {});
            console.log({result:result.records.keys})
            const recommendations = result.records.map(record => record.get('trendingProduct'));

            return recommendations;  // return session node props
        }
        catch(e){
            throw e;
        }
    }

    async enrichProductList(inputProductIds: string[], minCount = 10): Promise<Product[]> {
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

            sql = `SELECT * FROM product WHERE product_id IN (${placeholders})`;
            params.push(...inputProductIds);

            if (fillerCount > 0) {
            sql += `
                UNION ALL
                SELECT * FROM product
                WHERE product_id NOT IN (${placeholders})
                ORDER BY RAND()
                LIMIT ?
            `;
            params.push(...inputProductIds, fillerCount);
            }
        }
        return await this.productRepo.query(sql, params);
    }


    // async enrichProductList(inputProductIds: string[], minCount = 10): Promise<Product[]> {
    //     // if (!inputProductIds.length) {
    //     //     throw new Error("inputProductIds cannot be empty");
    //     // }

    //     // 1) Compute how many random fillers we need
    //     const existingCount = inputProductIds.length;
    //     const fillerCount = Math.max(0, minCount - existingCount);

    //     // 2) Build placeholders for the IN-clauses
    //     const placeholders = inputProductIds.map(() => '?').join(',');

    //     // 3) Build the SQL. If no fillers needed, we just select the inputs.
    //     let sql = `SELECT * FROM product WHERE id IN (${placeholders})`;
    //     const params: any[] = [...inputProductIds];

    //     if (fillerCount > 0) {
    //         sql += `
    //         UNION ALL
    //         SELECT * FROM product
    //         WHERE id NOT IN (${inputProductIds.length? placeholders: ' '})
    //         ORDER BY RAND()
    //         LIMIT ?
    //         `;
    //         params.push(...inputProductIds, fillerCount);
    //     }
    //     console.log({query})
    //     // 4) Execute the query
    //     return await this.productRepo.query(sql, params);
    // }

//     async enrichProductList(inputProductIds: string[], minCount = 10): Promise<Product[]> {
//         const query = `
//             WITH input_products AS (
//             SELECT * FROM product WHERE product_id IN (${inputProductIds.map((_, i) => `$${i + 1}`).join(',')})
//             ),
//             random_fillers AS (
//             SELECT * FROM Product
//             WHERE id NOT IN (${inputProductIds.map((_, i) => `$${i + 1}`).join(',')})
//             ORDER BY RAND()
//             LIMIT ${minCount} - (SELECT COUNT(*) FROM input_products)
//             )
//             SELECT * FROM input_products
//             UNION ALL
//             SELECT * FROM random_fillers;
//         `;
//         console.log({query})
//         const params = [...inputProductIds, minCount];

//         return await this.productRepo.query(query, params);
// }


}
