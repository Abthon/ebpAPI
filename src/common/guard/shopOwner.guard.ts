import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { Reflector } from '@nestjs/core';
  import { ShopService } from 'src/shop/shop.service';
  import { SHOP_OWNER_CHECK_OPTIONS } from 'src/common/decorators/shop-owner-check-options.decorator';
  
  @Injectable()
  export class ShopOwnerGuard implements CanActivate {
    constructor(
      private readonly shopService: ShopService,
      private readonly reflector: Reflector,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const user = request.user;
      const shopId = request.params.id;
  
      if (!user || !shopId) {
        throw new UnauthorizedException('Missing user or shop ID');
      }
  
      // ✅ Allow admin to pass
      if (user.type === 'ADMIN') {
        return true;
      }
  
      const options =
        this.reflector.get<{ fields?: string }>(
          SHOP_OWNER_CHECK_OPTIONS,
          context.getHandler(),
        ) || {};
  
      const shop = await this.shopService.findOne(shopId, {
        fields: options.fields ?? 'user.id',
      });
  
      if (!shop || user.id !== shop?.user?.id) {
        throw new UnauthorizedException(
          `You are not authorized to perform this action on this shop`,
        );
      }
  
      return true;
    }
  }
  