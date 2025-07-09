import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ShopService } from './shop.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload } from '../common/constants';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { ApprovalShopDto } from './dto/approval-shop.dto';
import { EmailService } from 'src/email/email.service';

@Controller('shops')
export class ShopController {
  constructor(
    private readonly shopService: ShopService,
    private readonly emailService: EmailService
  ) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createShopDto: CreateShopDto
  ) {
    return this.shopService.create(user, createShopDto);
  }

  @ApiFindAllQueryParams()
  @UseGuards(AdminJwtAuthGuard)
  @Get()
  async findAll(
    @Query() queryParams?: FindAllQueryParams) {
    return this.shopService.findAll(queryParams);
  }

  @ApiFindOneQueryParams()
  @UseGuards(AdminJwtAuthGuard)
  @Get(':id')
  async findOne(@Query() queryParams: FindOneQueryParams, @Param('id') id: string) {
    return this.shopService.findOne(id, queryParams);
  }

  //? TODO: Allow for admin 
  @Patch(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({source:'params', field: 'id' })
  async update(
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto
  ) {
    return this.shopService.update(id, updateShopDto);
  }

  @Patch(':id/approval')
  @UseGuards(AdminJwtAuthGuard)
  async approval(
    @Param('id') id: string,
    @Body() approvalShopDto: ApprovalShopDto
  ) {
    const shop = await this.shopService.update(id, approvalShopDto);
    const {email: to, isVerified, status} = shop 
    this.emailService.sendEmail({
      to,
      subject:"Update on your shops status",
      template:"./shop-status-update",
      context:{ status, isVerified }
    })
    return shop
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard, ShopOwnerGuard)
  @ShopOwnerCheckOptions({source:'params', field: 'id' })
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string
  ): Promise<void> {
    return this.shopService.remove(id);
  }
} 