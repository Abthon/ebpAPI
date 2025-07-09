import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from '../_dto/create-inventory.dto';
import { UpdateInventoryDto } from '../_dto/update-inventory.dto';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';
import { NonGetGuard } from 'src/common/guard/non-get.guard';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';

@Controller(':prodId/inventory')
@DynamicGuards(
  NonGetGuard(AdminJwtAuthGuard),
  NonGetGuard(UserJwtAuthGuard),
  NonGetGuard(ShopOwnerGuard)
)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // TODO: ADD CREATE ENDPOINT

  @Get()
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.inventoryService.findAll(queryParams);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.inventoryService.findOne(id, queryParams);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto) {
    return this.inventoryService.update(id, updateInventoryDto);
  }

  // @Delete(':id')
  // @UseGuards(UserJwtAuthGuard)
  // remove(@Param('id') id: string) {
  //   return this.inventoryService.remove(id);
  // }
}
