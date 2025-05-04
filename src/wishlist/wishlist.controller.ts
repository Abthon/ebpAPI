import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiParam, ApiQuery } from '@nestjs/swagger';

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
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.wishlistService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)
  update(@Param('id') id: string, @Body() updateWishlistDto: UpdateWishlistDto) {
    return this.wishlistService.update(id, updateWishlistDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  @ApiOperation({ summary: 'Remove wishlist item' })
  remove(@Param('id') id: string) {
    return this.wishlistService.remove(id);
  }

  @Delete('user/:userId/clear')
  @UseGuards(UserJwtAuthGuard)
  @ApiOperation({ summary: 'Clear user wishlist' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  clearWishlist(@Param('userId') userId: string) {
    return this.wishlistService.clearWishlist(userId);
  }

  @Post(':id/move-to-cart')
  @UseGuards(UserJwtAuthGuard)
  @ApiOperation({ summary: 'Move wishlist item to cart' })
  @ApiParam({ name: 'id', description: 'Wishlist item ID' })
  @ApiQuery({ name: 'quantity', required: false, description: 'Quantity to add to cart (default: 1)' })
  moveToCart(
    @Param('id') id: string,
    @Query('quantity') quantity?: number
  ) {
    return this.wishlistService.moveToCart(id, quantity);
  }
}
