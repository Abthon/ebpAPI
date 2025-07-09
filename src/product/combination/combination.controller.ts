import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { CombinationService } from './combination.service';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { NonGetGuard } from 'src/common/guard/non-get.guard';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';

@Controller(':prodId/combinations')
@DynamicGuards(
  NonGetGuard(AdminJwtAuthGuard),
  NonGetGuard(UserJwtAuthGuard),
  NonGetGuard(ShopOwnerGuard)
)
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
