import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'product',
      pathToUserId: 'shop.user',
    },
  })
  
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
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'product',
      pathToUserId: 'shop.user',
    },
  })
 
  update(@Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto) {
    return this.inventoryService.update(id, updateInventoryDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'product',
      pathToUserId: 'shop.user',
    },
  })
 
  remove(@Param('id') id: string) {
    return this.inventoryService.remove(id);
  }
}
