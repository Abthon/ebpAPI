import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload } from '../common/constants';
import { Product } from '../common/entities/product.entity';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  async create(
    @Body() createProductDto: CreateProductDto
  ) {
    return this.productService.create(createProductDto);
  }

  @ApiFindAllQueryParams()
  @Get()
  async findAll(@Query() queryParams: FindAllQueryParams) {
    return this.productService.findAll(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('shop/:shopId')
  async findByShop(
    @Param('shopId') shopId: string,
    @Query() queryParams: FindAllQueryParams
  ) {
    return this.productService.findByShop(shopId, queryParams);
  }

  @ApiFindOneQueryParams()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.productService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto
  ) {
    return this.productService.update(id, updateProductDto);
  }

  @Patch(':id/status')
  @UseGuards(AdminJwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto
  ) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
} 