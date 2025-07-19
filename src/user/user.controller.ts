import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { ShopService } from 'src/shop/shop.service';
import { AuthEnforcedQueryParams } from 'src/common/decorators/auth-enforced-query-decorator';
import { CartService } from 'src/cart/cart.service';
import { WishlistService } from 'src/wishlist/wishlist.service';
import { CheckoutService } from 'src/checkout/checkout.service';
import { RecommenderService } from 'src/recommender/recommender.service';
import { ApprovalUserDto } from './dto/approval-user.dto';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly shopService: ShopService,
    private readonly cartService: CartService,
    private readonly wishlistService: WishlistService,
    private readonly checkoutService: CheckoutService,
    private readonly recService: RecommenderService,
  ) {}
  
  @Get('guest/carts')
  async findGuestCarts( @Query() queryParams: FindAllQueryParams) {
    return this.cartService.findAllForGuest(queryParams);
  }

  @Get('guest/cart/:id')
  async findOneGuestCart(
    @Param('id') id: string,
    @Query('guest') guest: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.cartService.findOneForGuest(id, queryParams);
  }

  @Get('guest/wishlists')
  async findGuestWishlists( @Query() queryParams: FindAllQueryParams) {
    return this.wishlistService.findAllForGuest(queryParams);
  }

  @Get('guest/wishlists/:id')
  async findOneGuestWishlist(
    @Param('id') id: string,
    @Query('guest') guest: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.wishlistService.findOneForGuest(id, queryParams);
  }

  @Get('guest/checkouts')
  async findGuestCheckout( @Query() queryParams: FindAllQueryParams) {
    return this.checkoutService.findAllForGuest(queryParams);
  }

  @Get('guest/checkouts/items')
  async findGuestCheckoutItems( @Query() queryParams: FindAllQueryParams) {
    return this.checkoutService.findAllItemsForGuest(queryParams);
  }

  @Get('guest/checkouts/:id')
  async findOneGuestCheckout(
    @Param('id') id: string,
    @Query('guest') guest: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.checkoutService.findOneForGuest(id, queryParams);
  }

  @Get('me')
  @UseGuards(UserJwtAuthGuard)
  @ApiFindOneQueryParams()
  async getMe(
    @Query() queryParams,
    @CurrentUser() user: TokenPayload,
  ) {
    return await this.userService.findOne(user.id, queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('me/shops')
  @UseGuards(UserJwtAuthGuard)
  async findMyShops(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindAllQueryParams) queryParams,
  ) {
    return this.shopService.findAll(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get('me/shops/:id')
  @UseGuards(UserJwtAuthGuard)
  async findOneShop(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindOneQueryParams) queryParams,
    @Param('id') id: string
  ) {
    return this.shopService.findOne(id, queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('me/carts')
  @UseGuards(UserJwtAuthGuard)
  async findMyCarts(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindAllQueryParams) queryParams,
  ) {
    return this.cartService.findAll(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get('me/cart/:id')
  @UseGuards(UserJwtAuthGuard)
  async findOneCart(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindOneQueryParams) queryParams,
    @Param('id') id: string
  ) {
    return this.cartService.findOne(id, queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('me/wishilsts')
  @UseGuards(UserJwtAuthGuard)
  async findMyWishlists(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindAllQueryParams) queryParams,
  ) {
    return this.wishlistService.findAll(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get('me/wishilsts/:id')
  @UseGuards(UserJwtAuthGuard)
  async findOneWishlist(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindOneQueryParams) queryParams,
    @Param('id') id: string
  ) {
    return this.wishlistService.findOne(id, queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('me/checkouts')
  @UseGuards(UserJwtAuthGuard)
  async findMyCheckouts(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindAllQueryParams) queryParams,
  ) {
    return this.checkoutService.findAll(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('me/checkouts/items')
  @UseGuards(UserJwtAuthGuard)
  async findMyCheckoutItems(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindAllQueryParams) queryParams,
  ) {
    return this.checkoutService.findAllItems(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get('me/checkouts/:id')
  @UseGuards(UserJwtAuthGuard)
  async findOneCheckout(
    @CurrentUser() _: TokenPayload,
    @AuthEnforcedQueryParams(FindOneQueryParams) queryParams,
    @Param('id') id: string
  ) {
    return this.checkoutService.findOne(id, queryParams);
  }

  @Get("for-you")
  @UseGuards(UserJwtAuthGuard)
  async recommend(
    @CurrentUser() user: TokenPayload,
  ) {
    return await this.recService.recommend(user.id);
  }

  @ApiFindOneQueryParams([
    new AdminJwtAuthGuard()
  ])  
  @Get()
  findAll(
    @Query() queryparams?: FindAllQueryParams
  ) {
    return this.userService.findAll(queryparams);
  }

  @ApiFindOneQueryParams([
    new AdminJwtAuthGuard()
  ])
  @ApiFindOneQueryParams()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Patch(':id/approval')
    @UseGuards(AdminJwtAuthGuard)
    async approval(
      @Param('id') id: string,
      @Body() approvalUserDto: ApprovalUserDto
    ) {
      const user = await this.userService.update(id, approvalUserDto);
      return user
    }
  

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
