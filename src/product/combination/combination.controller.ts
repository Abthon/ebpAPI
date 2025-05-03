import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CombinationService } from './combination.service';
import { CreateCombinationDto } from '../dto/create-combination.dto';
import { UpdateCombinationDto } from '../dto/update-combination.dto';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from '../../common/decorators/shop-owner-check-options.decorator';

@ApiTags('Combinations')
@Controller('combinations')
export class CombinationController {
  constructor(private readonly combinationService: CombinationService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  create(@Body() createCombinationDto: CreateCombinationDto) {
    return this.combinationService.create(createCombinationDto);
  }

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

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'combination',
      idParam: 'id',
      pathToUserId: 'variant.product.shop.user',
    },
  })
  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'combination',
      idParam: 'id',
      pathToUserId: 'variant.product.shop.user',
    },
  })
  remove(@Param('id') id: string) {
    return this.combinationService.remove(id);
  }
}
