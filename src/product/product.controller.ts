import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './_dto/create-product.dto';
import { UpdateProductDto } from './_dto/update-product.dto';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { StatusProductDto } from './_dto/status-product.dto';
import { TagDto } from './_dto/create-tag.dto';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { MoveFolderInterceptor } from 'src/common/interceptors/move-file.interceptor';
import { Final_Files_Dir, Tmp_Files_Dir, ValidFolders } from 'src/common/constants';
import { DeleteExistingFolderInterceptor } from 'src/common/interceptors/delete-file.interceptor';
import { FeatureProductDto } from './_dto/isFeatured-product.dto';
import { RecommenderService } from 'src/recommender/recommender.service';
import { Actions } from 'src/recommender/_edges';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
      private readonly recService: RecommenderService
  ) {}

  @Post()
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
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
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {

    // TODO: Uncomment this when optional guard is ready
    // await this.recService.createProductWithAction({
    //   action: Actions.TO_VIEW,
    //   productId: id,
    //   isVariant: false,
    //   // userId: user.id
    // });

    return await this.productService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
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

  @Patch(':id/tag')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({
    lookupFrom: {
      entity: 'product',
      idParam: 'id',
      pathToUserId: 'shop.user',
    },
  })  
  // TODO: CHECK IF USER OWNS THE PRODUCT OR BETTER YET OWNS THE SHOP IS ENOUGH
  async updateTag(
    @Param('id') id: string,
    @Body() tagDto: TagDto
  ) {
    return this.productService.update(id, tagDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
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