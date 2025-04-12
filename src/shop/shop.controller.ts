import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ShopService } from './shop.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload } from '../common/constants';
import { Shop } from '../common/entities/shop.entity';

@ApiTags('shops')
@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new shop' })
  @ApiResponse({ status: 201, description: 'The shop has been successfully created.', type: Shop })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createShopDto: CreateShopDto
  ): Promise<Shop> {
    return this.shopService.create(user.id, createShopDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all shops' })
  @ApiResponse({ status: 200, description: 'Return all shops.', type: [Shop] })
  async findAll(): Promise<Shop[]> {
    return this.shopService.findAll();
  }

  @Get('my-shops')
  @UseGuards(UserJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all shops for the current user' })
  @ApiResponse({ status: 200, description: 'Return all shops for the current user.', type: [Shop] })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async findMyShops(@CurrentUser() user: TokenPayload): Promise<Shop[]> {
    return this.shopService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a shop by id' })
  @ApiResponse({ status: 200, description: 'Return the shop.', type: Shop })
  @ApiResponse({ status: 404, description: 'Shop not found.' })
  async findOne(@Param('id') id: string): Promise<Shop> {
    return this.shopService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a shop' })
  @ApiResponse({ status: 200, description: 'The shop has been successfully updated.', type: Shop })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Shop not found.' })
  async update(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto
  ): Promise<Shop> {
    return this.shopService.update(id, user.id, updateShopDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a shop' })
  @ApiResponse({ status: 200, description: 'The shop has been successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Shop not found.' })
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string
  ): Promise<void> {
    return this.shopService.remove(id, user.id);
  }
} 