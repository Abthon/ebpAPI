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
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'variant',
      idParam: 'variant',
      pathToUserId: 'product.shop.user',
    },
  })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new combination' })
  create(@Body() createCombinationDto: CreateCombinationDto) {
    return this.combinationService.create(createCombinationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Find all combinations' })
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.combinationService.findAll(queryParams);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find one combination by ID' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a combination by ID' })
  update(@Param('id') id: string, @Body() updateCombinationDto: UpdateCombinationDto) {
    return this.combinationService.update(id, updateCombinationDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'combination',
      idParam: 'id',
      pathToUserId: 'variant.product.shop.user',
    },
  })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a combination by ID' })
  remove(@Param('id') id: string) {
    return this.combinationService.remove(id);
  }
}
