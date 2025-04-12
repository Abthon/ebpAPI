import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ShopService } from './shop.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { ApiTags } from '@nestjs/swagger';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload } from '../common/constants';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';

@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post()
  @UseGuards(new UserJwtAuthGuard())
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createShopDto: CreateShopDto
  ) {
    return this.shopService.create(user, createShopDto);
  }
  @ApiFindAllQueryParams()
  @Get()
  async findAll(queryParams?: FindAllQueryParams) {
    return this.shopService.findAll(queryParams);
  }

  // @Get('my-shops')
  // @UseGuards(UserJwtAuthGuard)
  // async findMyShops(@CurrentUser() user: TokenPayload) {
    // return this.shopService.findAll(user.id);
  // }

  @ApiFindOneQueryParams()
  @Get(':id')
  async findOne(@Query() queryParams: FindOneQueryParams, @Param('id') id: string) {
    return this.shopService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(AdminJwtAuthGuard)
  async update(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto
  ) {
    return this.shopService.update(id, updateShopDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string
  ): Promise<void> {
    return this.shopService.remove(id);
  }
} 