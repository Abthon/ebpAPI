import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './_dto/create-product.dto';
import { UpdateProductDto } from './_dto/update-product.dto';
import { UserJwtAuthGuard, AdminJwtAuthGuard, OptionalJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { StatusProductDto } from './_dto/status-product.dto';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { MoveFolderInterceptor } from 'src/common/interceptors/move-file.interceptor';
import { Final_Files_Dir, Tmp_Files_Dir, TokenPayload, ValidFolders } from 'src/common/constants';
import { DeleteExistingFolderInterceptor } from 'src/common/interceptors/delete-file.interceptor';
import { FeatureProductDto } from './_dto/isFeatured-product.dto';
import { RecommenderService } from 'src/recommender/recommender.service';
import { Actions } from 'src/recommender/_edges';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly recService: RecommenderService
  ) {}

  @Post()
  @DynamicGuards(
   new AdminJwtAuthGuard(),
   new UserJwtAuthGuard(),
   ShopOwnerGuard
  )
  @ShopOwnerCheckOptions({source:'body', field:CreateProductDto.SHOP_FIELD})
  @UseInterceptors(
    new MoveFolderInterceptor({
      fromBaseDir: Tmp_Files_Dir,
      toBaseDir: Final_Files_Dir,
      subDir: ValidFolders.PRODUCT,
      subSubDir: (req) => req.body?.uploadUuid,
    })
  )       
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

  @ApiFindOneQueryParams()
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: TokenPayload,
    @Query() queryParams: FindOneQueryParams
  ) {

    if (user?.id) {
      this.recService.createProductWithAction({
        action: Actions.TO_VIEW,
        productId: id,
        isVariant: false,
        userId: user.id
      });
    }
    return await this.productService.findOne(id, queryParams);
  }

  @Patch(':id')
  @DynamicGuards(
   new AdminJwtAuthGuard(),
   new UserJwtAuthGuard(),
   ShopOwnerGuard
  )
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'id',
      pathToUserId: 'shop.user',
    },
  })
  //  TODO: UNIMLEMENTED
  // @UseInterceptors(
  //   fileUpload( FILE_UPLOAD_KEY , {
  //     baseDir: Final_Files_Dir,
  //     subDir: ValidFolders.PRODUCT,
  //     subSubDir: (req) => req.params.id,
  //   })
  // )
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
    @Body() statusProductDto: StatusProductDto
  ) {
    return this.productService.update(id, statusProductDto);
  }

  @Patch(':id/feature')
  @UseGuards(AdminJwtAuthGuard)
  async toggleFeatured(
    @Param('id') id: string,
    @Body() featuredProductDto: FeatureProductDto
  ) {
    return this.productService.update(id, featuredProductDto);
  }

  @Get("related/:productId")
  async related(
    @Param("productId") id: string
  ) {
    return await this.recService.related(id);
  }
  // TODO: Query not ready yet 
  // @Get("trending")
  // async trending() {
  //   return await this.recService.trending();
  // }


  @Delete(':id')
  @DynamicGuards(
   new AdminJwtAuthGuard(),
   new UserJwtAuthGuard(),
   ShopOwnerGuard
  )
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'id',
      pathToUserId: 'shop.user',
    },
  })
  @UseInterceptors(
    new DeleteExistingFolderInterceptor({
      baseDir: Final_Files_Dir,
      subDir: ValidFolders.PRODUCT,
      subSubDir: (req) => req.params.id,
    })
  ) 
  async remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
} 