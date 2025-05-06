import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../common/middlewares/api-features.dto';
import { TokenPayload } from 'src/common/constants';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  create(
    @CurrentUser() user: TokenPayload,
    @Body() createWishlistDto: CreateWishlistDto) {
    return this.wishlistService.addToWishlist(user.id, createWishlistDto);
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

  // @Patch(':id')
  // @UseGuards(UserJwtAuthGuard)
  // update(@Param('id') id: string, @Body() updateWishlistDto: UpdateWishlistDto) {
  //   return this.wishlistService.update(id, updateWishlistDto);
  // }

  // TODO: Check user for ownership as a decorator
  @Post(':id/move-to-cart')
  @UseGuards(UserJwtAuthGuard)
  moveToCart(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Query('quantity') quantity?: number,
  ) {
    return this.wishlistService.moveToCart(user.id,id, quantity);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  remove(
  @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
  ) {
    return this.wishlistService.remove(user.id,id);
  }

  @Delete('clear')
  @UseGuards(UserJwtAuthGuard)
  clearWishlist(
    @CurrentUser() user: TokenPayload
  ) {
    return this.wishlistService.clearWishlist(user.id);
  }
}
