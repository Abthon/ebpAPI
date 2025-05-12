import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CombinationService } from './combination.service';
import { CreateCombinationDto } from '../_dto/create-combination.dto';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from '../../common/decorators/shop-owner-check-options.decorator';

@ApiTags('Combinations')
@Controller('combinations')
export class CombinationController {
  constructor(private readonly combinationService: CombinationService) {}


  @Get()
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.combinationService.findAll(queryParams);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.combinationService.findOne(id, queryParams);
  }

}
