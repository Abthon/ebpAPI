import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { TagService } from './tag.service';
import { CreateTagDto } from '../_dto/create-tag.dto';
import { UpdateTagDto } from '../_dto/update-tag.dto';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShopOwnerGuard } from '../../common/guard/shopOwner.guard';
import { ShopOwnerCheckOptions } from '../../common/decorators/shop-owner-check-options.decorator';

@ApiTags('Tags')
@Controller('tags')
@ApiBearerAuth()
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'product',
      pathToUserId: 'shop.user',
    },
  })
  @ApiOperation({ summary: 'Create a new tag' })
  create(@Body() createTagDto: CreateTagDto) {
    return this.tagService.create(createTagDto);
  }

  @Get()
  @ApiFindAllQueryParams()
  @ApiOperation({ summary: 'Get all tags' })
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.tagService.findAll(queryParams);
  }

  @Get(':id')
  @ApiFindOneQueryParams()
  @ApiOperation({ summary: 'Get a tag by ID' })
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.tagService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'tag',
      idParam: 'id',
      pathToUserId: 'product.shop.user',
    },
  })
  @ApiOperation({ summary: 'Update a tag' })
  update(@Param('id') id: string, @Body() updateTagDto: UpdateTagDto) {
    return this.tagService.update(id, updateTagDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'tag',
      idParam: 'id',
      pathToUserId: 'product.shop.user',
    },
  })
  @ApiOperation({ summary: 'Remove a tag' })
  remove(@Param('id') id: string) {
    return this.tagService.remove(id);
  }
}
