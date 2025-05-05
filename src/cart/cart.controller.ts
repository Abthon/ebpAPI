import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}


  @Get()
  @UseGuards(UserJwtAuthGuard)
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.cartService.findAll(queryParams);
  }

  @Get(':id')
  @UseGuards(UserJwtAuthGuard)
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.cartService.findOne(id, queryParams);
  }

  @Post()
  @UseGuards(UserJwtAuthGuard)
  create(
    @CurrentUser() user: TokenPayload,
    @Body() createCartDto: CreateCartDto) {
    return this.cartService.addToCart(user.id,createCartDto);
  }

  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)
  update(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.update(user.id,id, updateCartDto);
  }

  @Delete('clear')
  @UseGuards(UserJwtAuthGuard)
  clearCart(
    @CurrentUser() user: TokenPayload,
  ) {
    return this.cartService.clearCart(user.id);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.cartService.remove(id);
  }

}
