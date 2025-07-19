import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { AdminJwtAuthGuard, OptionalJwtAuthGuard, UserJwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';
import { DeleteCheckoutDto } from './dto/delete-checkout.dto';
import { CheckoutStatusDto } from './dto/checkout-status.dto';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createCheckoutDto: CreateCheckoutDto
   ) {
    return this.checkoutService.create(user, createCheckoutDto);
  }

  @ApiFindAllQueryParams()
  @UseGuards(AdminJwtAuthGuard)
  @Get()
  async findAll(@Query() queryParams: FindAllQueryParams) {
    return this.checkoutService.findAll(queryParams);
  }

  @ApiFindAllQueryParams()
  @UseGuards(AdminJwtAuthGuard)
  @Get('/items')
  async findAllItems(@Query() queryParams: FindAllQueryParams) {
    return this.checkoutService.findAllItems(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get(':id')
  @UseGuards(AdminJwtAuthGuard)
  async findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.checkoutService.findOne(id, queryParams);
  }

  @Patch('status/:id')
  @UseGuards(AdminJwtAuthGuard)
  async statusUpdate(
    @Param('id') id: string,
    @Body() chekoutStatusUpdateDto: CheckoutStatusDto
  ) {
    const checkout = await this.checkoutService.statusUpdate(id, chekoutStatusUpdateDto);
    return checkout
  }

  @Get('orders/:shopId')
  @UseGuards(UserJwtAuthGuard)
  async orders(
    @Param('shopId') id: string,
  ) {
    const checkout = await this.checkoutService.getOrdersForShop(id);
    return checkout
  }

  @Delete(':id')
  @UseGuards(OptionalJwtAuthGuard)
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string,
    @Body() deleteCheckoutDto: DeleteCheckoutDto
) {
    return this.checkoutService.remove(id, user, deleteCheckoutDto);
  }
}