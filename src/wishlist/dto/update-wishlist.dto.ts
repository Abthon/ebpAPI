import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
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

  @ApiProperty({
    description: 'The ID of the guest user (if no authenticated user)', required: false,
    example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
  })
  @IsOptional()
  @IsString()
  guest?: string;
}