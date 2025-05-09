import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { WarrantyService } from './warranty.service';
import { CreateWarrantyDto } from '../_dto/create-warranty.dto';
import { UpdateWarrantyDto } from '../_dto/update-warranty.dto';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from '../../common/decorators/shop-owner-check-options.decorator';

@ApiTags('Warranties')
@Controller('warranties')
@ApiBearerAuth()
export class WarrantyController {
  constructor(private readonly warrantyService: WarrantyService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'product',
      pathToUserId: 'shop.user',
    },
  })
  @ApiOperation({ summary: 'Create a new warranty' })
  create(@Body() createWarrantyDto: CreateWarrantyDto) {
    return this.warrantyService.create(createWarrantyDto);
  }

  @Get()
  @ApiFindAllQueryParams()
  @ApiOperation({ summary: 'Get all warranties' })
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.warrantyService.findAll(queryParams);
  }

  @Get(':id')
  @ApiFindOneQueryParams()
  @ApiOperation({ summary: 'Get a warranty by ID' })
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.warrantyService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'warranty',
      idParam: 'id',
      pathToUserId: 'product.shop.user',
    },
  })
  @ApiOperation({ summary: 'Update a warranty' })
  update(@Param('id') id: string, @Body() updateWarrantyDto: UpdateWarrantyDto) {
    return this.warrantyService.update(id, updateWarrantyDto);
  }

  @Patch(':id/approve')
  @UseGuards(AdminJwtAuthGuard)
  @ApiOperation({ summary: 'Approve a warranty (admin only)' })
  approve(@Param('id') id: string) {
    return this.warrantyService.update(id, { approved: true });
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'warranty',
      idParam: 'id',
      pathToUserId: 'product.shop.user',
    },
  })
  @ApiOperation({ summary: 'Remove a warranty' })
  remove(@Param('id') id: string) {
    return this.warrantyService.remove(id);
  }
}
