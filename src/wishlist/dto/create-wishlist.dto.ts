import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { RequiredIfPropertyMissing } from 'src/common/validators/required-if.validator';

export class CreateWishlistDto {

  @ApiProperty({ 
    description: 'Product in the wishlist (if not a variant)', required: false,
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @RequiredIfPropertyMissing('variant')
  @IsUUID()
  product?: string;

  @ApiProperty({ 
    description: 'Variant in the wishlist (if not a regular product)', required: false,
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @RequiredIfPropertyMissing('product')
  @IsUUID()
  variant?: string;
}
