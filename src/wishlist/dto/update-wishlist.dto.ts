import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { RequiredIfPropertyMissing } from 'src/common/validators/required-if.validator';

export class UpdateWishlistDto {
  @ApiProperty({ description: 'Product in the wishlist (if not a variant)', required: false })
  @RequiredIfPropertyMissing('variant')
  @IsUUID()
  product?: string;

  @ApiProperty({ description: 'Variant in the wishlist (if not a regular product)', required: false })
  @IsUUID()
  @RequiredIfPropertyMissing('product')
  variant?: string;
}