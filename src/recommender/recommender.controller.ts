import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { RecommenderService } from './recommender.service';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Actions } from './_edges';
import { ProductWithActionNodeDto, SessionNodeDto } from './_nodes';


class productIdDto {
  @ApiProperty({example: '123e4567-e89b-12d3-a456-426614174000'})
  @IsUUID()
  productId:string[]
}

@Controller('recommender')
export class RecommenderController {
  constructor(private readonly recommenderService: RecommenderService) {}

    @Post("PWA")
    async createProductWithAction(
      @Body() {productId, isVariant, action, userId}: ProductWithActionNodeDto,
    ) {
      return await this.recommenderService.createProductWithAction(
        {
          action,
          productId,
          isVariant,
          userId
        });
    }

    @Post("SESSION")
    async createSession(
      @Body() {userId}: SessionNodeDto,
    ) {
      return await this.recommenderService.createOrReturnSession({userId});
    }

    @Post("cooccurance")
    async cooccurance() {
      return await this.recommenderService.calculateProductCoOccurrence();
    }

    @Post("recommend/:id")
    async recommend(
      @Param("id") id: string
    ) {
      return await this.recommenderService.recommend(id);
    }

    @Post("related/:id")
    async related(
      @Param("id") id: string
    ) {
      return await this.recommenderService.related(id);
    }

    @Post("trending")
    async trending(
      @Body() {productId}: productIdDto
    ) {
      return await this.recommenderService.trending();
    }

    @Post('enrich')
    async enrichProductList(
      @Body() products: productIdDto[]
    ){
      return await this.recommenderService.enrichProductList(products)
    }

}
