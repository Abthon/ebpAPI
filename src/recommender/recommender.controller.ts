import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { RecommenderService } from './recommender.service';
import { IsEnum, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Actions } from './_edges';

class productWithActionDto {
  @ApiProperty()
  @IsString()
  productId: string;

  @ApiProperty()
  @IsString()
  sessionId: string;

  @ApiProperty()
  @IsEnum(Actions)
  action: Actions;

  @ApiProperty()
  @IsString()
  userId: string;

}


class createsessionDto {
  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty()
  @IsString()
  sessionId: string;

  timeStamp: Actions;

}

class productIdDto {
  @ApiProperty()
  @IsString()
  productId:string
}

@Controller('recommender')
export class RecommenderController {
  constructor(private readonly recommenderService: RecommenderService) {}

    @Post("PWA")
    async createProductWithAction(
      @Body() {productId, action, sessionId, userId}: productWithActionDto,
    ) {
      return await this.recommenderService.createProductWithAction(
        {
          sessionId, 
          action,
          productId,
          userId
        });
    }

    @Post("SESSION")
    async createSession(
      @Body() {userId, sessionId}: createsessionDto,
    ) {
      return await this.recommenderService.createSession({sessionId, userId});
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
    async enrichProductList(){
      return await this.recommenderService.enrichProductList([])
    }

}
