export interface ShopOwnerCheckOptionsType {
  source?: 'params' | 'query' | 'body' | 'user' | 'lookup';
  field?: string;
  lookupFrom?: {
    entity: 'product' | 'listing' | string;
    idParam: string; // e.g., "id"
    pathToUserId: string; // e.g., "shop.user.id"
  };
}


import { SetMetadata } from '@nestjs/common';

export const SHOP_OWNER_CHECK_OPTIONS = 'SHOP_OWNER_CHECK_OPTIONS';

// export interface ShopOwnerCheckOptionsType {
//   source?: 'params' | 'query' | 'body' | 'user';
//   field?: string;
// }

export const ShopOwnerCheckOptions = (
  options: ShopOwnerCheckOptionsType = {},
) => SetMetadata(SHOP_OWNER_CHECK_OPTIONS, options);
