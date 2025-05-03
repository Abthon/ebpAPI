import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdateWishlistDto {
  @ApiProperty({
    description: 'Product ID to change to',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiProperty({
    description: 'Variant ID to change to',
    example: '123e4567-e89b-12d3-a456-426614174000', 
    required: false
  })
  @IsOptional()
  @IsUUID()
  variantId?: string;
}