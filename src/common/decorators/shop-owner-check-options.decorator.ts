import { SetMetadata } from '@nestjs/common';

export const SHOP_OWNER_CHECK_OPTIONS = 'SHOP_OWNER_CHECK_OPTIONS';

export const ShopOwnerCheckOptions = (options: { fields?: string } = {}) =>
  SetMetadata(SHOP_OWNER_CHECK_OPTIONS, options);
