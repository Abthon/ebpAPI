import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { OptionService } from './option.service';
import { CreateOptionDto } from '../_dto/create-option.dto';
import { UpdateOptionDto } from '../_dto/update-option.dto';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from '../../common/decorators/shop-owner-check-options.decorator';

@ApiTags('Options')
@Controller('options')
export class OptionController {
  constructor(private readonly optionService: OptionService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'group',
      idParam: 'group',
      pathToUserId: 'product.shop.user',
    },
  })

  create(@Body() createOptionDto: CreateOptionDto) {
    return this.optionService.create(createOptionDto);
  }

  @Get()
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.optionService.findAll(queryParams);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.optionService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'group',
      idParam: 'group',
      pathToUserId: 'product.shop.user',
    },
  })
  
  update(@Param('id') id: string, @Body() updateOptionDto: UpdateOptionDto) {
    return this.optionService.update(id, updateOptionDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'group',
      idParam: 'group',
      pathToUserId: 'product.shop.user',
    },
  })
 
  remove(@Param('id') id: string) {
    return this.optionService.remove(id);
  }
}
