import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { VariantService } from './variant.service';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { CreateVariantDto } from '../_dto/create-variant.dto';
import { UpdateVariantDto } from '../_dto/update-variant.dto';


@Controller('variants')
export class VariantController {
  constructor(private readonly variantService: VariantService) {}

  @Post()
  async create(@Body() createVariantDto: CreateVariantDto) {
    return this.variantService.create(createVariantDto);
  }

  @Get()
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.variantService.findAll(queryParams);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.variantService.findOne(id, queryParams);
  }

  @Patch(':id')
  update(
    @Param('id') id: string, 
    @Body() updateVariantDto: UpdateVariantDto
  ) {
    return this.variantService.update(id, updateVariantDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.variantService.remove(id);
  }
}
