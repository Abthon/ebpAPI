import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { Category } from '../common/entities/category.entity';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UseGuards(AdminJwtAuthGuard)
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @ApiFindAllQueryParams()
  @Get()
  async findAll(@Query() queryParams: FindAllQueryParams) {
    return this.categoryService.findAll(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('root')
  async findRootCategories(@Query() queryParams: FindAllQueryParams) {
    return this.categoryService.findRootCategories(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('parent/:parentId/children')
  async findChildCategories(
    @Param('parentId') parentId: string,
    @Query() queryParams: FindAllQueryParams
  ) {
    return this.categoryService.findChildCategories(parentId, queryParams);
  }

  @ApiFindOneQueryParams()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.categoryService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(AdminJwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto
  ) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  @UseGuards(AdminJwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }
} 