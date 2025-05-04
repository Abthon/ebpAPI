import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';

export class UpdateWishlistDto {
  @ApiProperty({ description: 'Product in the wishlist (if not a variant)', required: false })
  @IsOptional()
  product?: Product;

  @ApiProperty({ description: 'Variant in the wishlist (if not a regular product)', required: false })
  @IsOptional()
  variant?: Variant;
}