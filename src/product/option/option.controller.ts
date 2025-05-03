import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { OptionService } from './option.service';
import { CreateOptionDto } from '../dto/create-option.dto';
import { UpdateOptionDto } from '../dto/update-option.dto';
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new option' })
  create(@Body() createOptionDto: CreateOptionDto) {
    return this.optionService.create(createOptionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Find all options' })
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.optionService.findAll(queryParams);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find one option by ID' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an option by ID' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an option by ID' })
  remove(@Param('id') id: string) {
    return this.optionService.remove(id);
  }
}
