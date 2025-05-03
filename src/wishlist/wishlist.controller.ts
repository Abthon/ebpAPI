import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';

@ApiTags('Wishlist')
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)

  create(@Body() createWishlistDto: CreateWishlistDto) {
    return this.wishlistService.addToWishlist(createWishlistDto);
  }

  @Get()
  @UseGuards(UserJwtAuthGuard)
 
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.wishlistService.findAll(queryParams);
  }

  @Get(':id')
  @UseGuards(UserJwtAuthGuard)
 
  findOne(@Param('id') id: string, @Query() queryParams: FindOneQueryParams) {
    return this.wishlistService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)

  update(@Param('id') id: string, @Body() updateWishlistDto: UpdateWishlistDto) {
    return this.wishlistService.update(id, updateWishlistDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)

  remove(@Param('id') id: string) {
    return this.wishlistService.remove(id);
  }

  @Delete('owner/:ownerId')
  @UseGuards(UserJwtAuthGuard)

  clearOwnerWishlist(@Param('ownerId') ownerId: string) {
    return this.wishlistService.clearWishlist(ownerId);
  }

  @Get('owner/:ownerId')
  @UseGuards(UserJwtAuthGuard)

  findOwnerWishlist(@Param('ownerId') ownerId: string, @Query() queryParams: FindAllQueryParams) {
    return this.wishlistService.findByOwner(ownerId, queryParams);
  }

  @Get('check-item')
  @UseGuards(UserJwtAuthGuard)

  checkItem(
    @Query('ownerId') ownerId: string, 
    @Query('productId') productId?: string,
    @Query('variantId') variantId?: string
  ) {
    return this.wishlistService.isItemInWishlist(ownerId, productId, variantId);
  }

  @Post('move-to-cart/:id')
  @UseGuards(UserJwtAuthGuard)
 
  moveToCart(@Param('id') id: string) {
    return this.wishlistService.moveToCart(id);
  }
}
