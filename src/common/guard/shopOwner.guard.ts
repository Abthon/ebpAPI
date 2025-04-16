import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { SHOP_OWNER_CHECK_OPTIONS, ShopOwnerCheckOptionsType } from 'src/common/decorators/shop-owner-check-options.decorator';

@Injectable()
export class ShopOwnerGuard implements CanActivate {
  constructor(
    private readonly dataSource: DataSource,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Admin bypass
    if (user.type === 'ADMIN') return true;

    const options = this.reflector.get<ShopOwnerCheckOptionsType>(
      SHOP_OWNER_CHECK_OPTIONS,
      context.getHandler(),
    );

    if (!options) {
      return true;
    }

    // 📍 Lookup Mode (for nested relationships like Product -> Shop -> User)
    if (options.lookupFrom) {
      const { entity, idParam, pathToUserId } = options.lookupFrom;
      const repo = this.dataSource.getRepository(entity);
      const entityId = request.params[idParam];

      if (!entityId) {
        throw new UnauthorizedException(`Missing ${idParam} in params`);
      }

      // const relations = pathToUserId.split('.').slice(0, -1);
      // const relations =
      //  pathToUserId
      //  .split('.').join('.'); // In this case, it doesn't need to slice or change anything

      console.log({pathToUserId})
      const item = await repo.findOne({
        where: { id: entityId },
        relations: [pathToUserId]
      });
      console.log({item})

      const ownerUserId = pathToUserId
        .split('.')
        .reduce((obj: any, key: string) => obj?.[key], item);
      console.log({item:item.shop.user.id,id:ownerUserId.id,userid:user.id})
      console.log(ownerUserId.id`` !== user.id)
      console.log(!!item)
      if (!item || ownerUserId.id !== user.id) {
        throw new UnauthorizedException('You are not authorized to access this resource');
      }

      return true;
    }

    // 🧾 Field + Source (simple flat checks)
    if (options.field && options.source) {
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

      return true;
    }

    // Default to false if no config
    throw new UnauthorizedException('Invalid authorization configuration');
  }
}
