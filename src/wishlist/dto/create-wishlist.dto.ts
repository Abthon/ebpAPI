import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { User } from '../../common/entities/user.entity';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';

export class CreateWishlistDto {
  @ApiProperty({ description: 'User who owns this wishlist item' })
  @IsNotEmpty()
  user: User;

  @ApiProperty({ description: 'Product in the wishlist (if not a variant)', required: false })
  @IsOptional()
  product?: Product;

  @ApiProperty({ description: 'Variant in the wishlist (if not a regular product)', required: false })
  @IsOptional()
  variant?: Variant;
}
