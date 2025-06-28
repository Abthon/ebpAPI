import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard, OptionalJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../common/middlewares/api-features.dto';
import { TokenPayload } from 'src/common/constants';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { RecommenderService } from 'src/recommender/recommender.service';
import { Actions } from 'src/recommender/_edges';
import { MoveToCartDto } from './dto/move-to-cart.dto';
import { DeleteWishlistDto } from './dto/delete-wishlist-dto';

@Controller('wishlist')
export class WishlistController {
  constructor(
    private readonly wishlistService: WishlistService,
    private readonly recService: RecommenderService
  ) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createWishlistDto: CreateWishlistDto) {

    if(user)
      {    
        this.recService.createProductWithAction({
          action: Actions.TO_WISHLIST,
          productId: createWishlistDto?.product ? createWishlistDto.product :  createWishlistDto?.variant,
          isVariant: !!createWishlistDto?.variant,
          userId: user.id
        });
      }

    return this.wishlistService.addToWishlist(user?.id, createWishlistDto);
  }

  @Get()
  @UseGuards(AdminJwtAuthGuard)
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.wishlistService.findAll(queryParams);
  }

  @Get(':id')
  @UseGuards(AdminJwtAuthGuard)
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.wishlistService.findOne(id, queryParams);
  }

  // TODO: Check user for ownership as a decorator
  @Post(':id/move-to-cart')
  @UseGuards(OptionalJwtAuthGuard)
  moveToCart(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Body() moveToCartDto : MoveToCartDto
  ) {
    return this.wishlistService.moveToCart(user?.id,id, moveToCartDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  remove(
  @CurrentUser() user: TokenPayload,
  @Param('id') id: string,
  @Body() deleteWishlistDto: DeleteWishlistDto
  ) {
    return this.wishlistService.remove(user?.id,id,deleteWishlistDto);
  }

  @Delete('clear')
  @UseGuards(OptionalJwtAuthGuard)
  clearWishlist(
    @CurrentUser() user: TokenPayload,
    @Body() deleteWishlistDto: DeleteWishlistDto
  ) {
    return this.wishlistService.clearWishlist(user?.id, deleteWishlistDto);
  }
}
