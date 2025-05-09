import { Body, Controller, Get, Post } from '@nestjs/common';
import { RecommenderService } from './recommender.service';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Actions } from './_edges';

class sessionDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  sessionId: string;

  @ApiProperty()
  @IsString()
  action: any;

  @ApiProperty()
  @IsString()
  user: string;

}
@Controller('recommender')
export class RecommenderController {
  constructor(private readonly recommenderService: RecommenderService) {}

    @Post()
    async createProductWithAction(
      @Body() {id, action, sessionId, user}: sessionDto,
    ) {
      return await this.recommenderService.createProductWithAction(
        {
          sessionId, 
          action,
          id: id,
          user
        });
    }
}
