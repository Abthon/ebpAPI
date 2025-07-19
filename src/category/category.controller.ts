import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AdminJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { MoveFolderInterceptor } from 'src/common/interceptors/move-file.interceptor';
import { Final_Files_Dir, Tmp_Files_Dir, ValidFolders } from 'src/common/constants';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UseGuards(AdminJwtAuthGuard)
  @UseInterceptors(
      new MoveFolderInterceptor({
        fromBaseDir: Tmp_Files_Dir,
        toBaseDir: Final_Files_Dir,
        subDir: ValidFolders.CATEGORY,
        subSubDir: (req) => req.body?.uploadUuid,
      })
    )   
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @ApiFindAllQueryParams()
  @Get()
  async findAll(@Query() queryParams: FindAllQueryParams) {
    return this.categoryService.findAll(queryParams);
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