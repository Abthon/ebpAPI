import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ShopService } from './shop.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload, UserTypes } from '../common/constants';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { ShopOwnerCheckOptions } from 'src/common/decorators/shop-owner-check-options.decorator';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { ApprovalShopDto } from './dto/approval-shop.dto';
import { EmailService } from 'src/email/email.service';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';
import { AuthService } from 'src/auth/auth.service';

@Controller('shops')
export class ShopController {
  constructor(
    private readonly authService: AuthService,
    private readonly shopService: ShopService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  @DynamicGuards(
    new AdminJwtAuthGuard(),
    new UserJwtAuthGuard(),
  )
  async create(
    @CurrentUser() userToken: TokenPayload,
    @Body() createShopDto: CreateShopDto
  ) {

  const userId = createShopDto.userId;
  const user = await this.authService._allowAdminAccess(userToken, userId, UserTypes.USER);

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

  @Patch(':id')
  @DynamicGuards(
   new AdminJwtAuthGuard(),
   new UserJwtAuthGuard(),
   ShopOwnerGuard
  )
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
  @DynamicGuards(
   new AdminJwtAuthGuard(),
   new UserJwtAuthGuard(),
   ShopOwnerGuard
  )  
  @ShopOwnerCheckOptions({source:'params', field: 'id' })
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string
  ): Promise<void> {
    return this.shopService.remove(id);
  }
} 