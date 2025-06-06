import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { VariantService } from './variant.service';
import { OptionalJwtAuthGuard, UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { CreateVariantDto } from '../_dto/create-variant.dto';
import { UpdateVariantDto } from '../_dto/update-variant.dto';
import { RecommenderService } from 'src/recommender/recommender.service';
import { Actions } from 'src/recommender/_edges';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';


@Controller('variants')
export class VariantController {
  constructor(
    private readonly variantService: VariantService,
      private readonly recService: RecommenderService
  ) {}

  @Post()
  async create(@Body() createVariantDto: CreateVariantDto) {
    return this.variantService.create(createVariantDto);
  }

  @Get()
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.variantService.findAll(queryParams);
  }

  @Get('populated-variant')
  populatedVariant(
    @Query('id') id: string,
  ){
    return this.variantService.populatedVariant(id);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: TokenPayload,
    @Query() queryParams: FindOneQueryParams
  ) {
    
    if (user?.id) {
    // console.log("user id", user.id);
    this.recService.createProductWithAction({
      action: Actions.TO_VIEW,
      productId: id,
      isVariant: true,
      userId: user.id
    });
    }

    return await this.variantService.findOne(id, queryParams);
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
