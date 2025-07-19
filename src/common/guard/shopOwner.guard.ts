import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { SHOP_OWNER_CHECK_OPTIONS, ShopOwnerCheckOptionsType } from 'src/common/decorators/shop-owner-check-options.decorator';
import { ShopStatus, UserTypes } from '../constants';

@Injectable()
export class ShopOwnerGuard implements CanActivate {
  
  private pathToUserId: string

  constructor(
    private readonly dataSource: DataSource,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new UnauthorizedException('User not found');

    // Admin bypass
    if (user.type === UserTypes.ADMIN) return true;

    const options = this.reflector.get<ShopOwnerCheckOptionsType>(
      SHOP_OWNER_CHECK_OPTIONS,
      context.getHandler(),
    );

    // For create
    if (options && options.field && options.source) {
      const container = request[options.source];
      const shopId = container?.[options.field];

      if (!shopId) {
        throw new UnauthorizedException('Missing shop ID');
      }

      const shopRepo = this.dataSource.getRepository('shop');
      const shop = await shopRepo.findOne({
        where: { id: shopId },
        relations: ['user'],
      });

      if (!shop || shop.user.id !== user.id) {
        throw new UnauthorizedException('You are not authorized to perform this action');
      }
      if(shop.status !== ShopStatus.APPROVED) throw new UnauthorizedException(`Your shop status is ${shop.status}, contact an admin to make it ${ShopStatus.APPROVED} to continue creating products `)

      return true;
    }
    // For everything else
    else {

      const repo = this.dataSource.getRepository('product');
      const entityId = request.params['prodId'];
      
      if (!entityId) {
        throw new UnauthorizedException(`Missing product id in params`);
      }
      console.log(this.pathToUserId)
      this.pathToUserId = 'shop.user'
      const item = await repo.findOne({
        where: { id: entityId },
        relations: [this.pathToUserId]
      });

      const ownerUserId = this.pathToUserId
        .split('.')
        .reduce((obj: any, key: string) => obj?.[key], item);

      if (!item || ownerUserId.id !== user.id) {
        throw new UnauthorizedException('You are not authorized to access this shop');
      }

      return true;
    }
  }
}
