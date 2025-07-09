import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { OptionService } from './option.service';
import { CreateOptionDto } from '../_dto/create-option.dto';
import { UpdateOptionDto } from '../_dto/update-option.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { NonGetGuard } from 'src/common/guard/non-get.guard';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';

@Controller(':prodId/options')
@DynamicGuards(
  NonGetGuard(AdminJwtAuthGuard),
  NonGetGuard(UserJwtAuthGuard),
  NonGetGuard(ShopOwnerGuard)
)
export class OptionController {
  constructor(private readonly optionService: OptionService) {}

  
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

  @Post()
  create(@Body() createOptionDto: CreateOptionDto) {
    return this.optionService.create(createOptionDto);
  }
   
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOptionDto: UpdateOptionDto) {
    return this.optionService.update(id, updateOptionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.optionService.remove(id);
  }
}
