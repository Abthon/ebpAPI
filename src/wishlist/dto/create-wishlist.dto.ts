import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { RequiredIfPropertyMissing } from 'src/common/validators/required-if.validator';

export class CreateWishlistDto {

  @ApiProperty({
    description: 'The ID of the guest user (if no authenticated user)', required: false,
    example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
  })
  @IsOptional()
  @IsUUID()
  guest?: string;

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
