import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AdminJwtAuthGuard, OptionalJwtAuthGuard, UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';
import { RecommenderService } from 'src/recommender/recommender.service';
import { Actions } from 'src/recommender/_edges';
import { DeleteCartDto } from './dto/delete-cart-dto';
import { v4 as uuidv4 } from 'uuid';
@Controller('cart')
export class CartController {
  constructor(
    private readonly cartService: CartService,
    private readonly recService: RecommenderService
  ) {}


  @Get()
  @UseGuards(AdminJwtAuthGuard)
  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.cartService.findAll(queryParams);
  }

  @Get(':id')
  @UseGuards(AdminJwtAuthGuard)
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.cartService.findOne(id, queryParams);
  }

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createCartDto: CreateCartDto) {
    if(user)
      {    
        this.recService.createProductWithAction({
          action: Actions.TO_CART,
          productId: createCartDto?.product ? createCartDto.product :  createCartDto?.variant,
          isVariant: !!createCartDto?.variant,
          userId: user.id
        });
      }

    const guest = user ? null : createCartDto.guest? createCartDto.guest : uuidv4();

    return await this.cartService.addToCart(user?.id, createCartDto, guest);
 }

  @Patch(':id')
  @UseGuards(OptionalJwtAuthGuard)
  update(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.update(user?.id,id, updateCartDto);
  }

  @Delete('clear')
  @UseGuards(OptionalJwtAuthGuard)
  clearCart(
    @CurrentUser() user: TokenPayload,
    @Body() deleteCartDto : DeleteCartDto
  ) {
    return this.cartService.clearCart(user?.id, deleteCartDto);

  }

  @Delete(':id')
  @UseGuards(OptionalJwtAuthGuard)
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Body() deleteCartDto : DeleteCartDto
  ) {
    return this.cartService.remove(id, user, deleteCartDto);
  }
}
