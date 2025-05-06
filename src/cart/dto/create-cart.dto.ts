import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { RequiredIfPropertyMissing } from 'src/common/validators/required-if.validator';

export class CreateCartDto {

  @ApiProperty({ 
    description: 'Product in the wishlist (if not a variant)', required: false,
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsUUID()
  @RequiredIfPropertyMissing('variant')
  product?: string;

  @ApiProperty({ 
    description: 'Variant in the wishlist (if not a regular product)', required: false,
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @RequiredIfPropertyMissing('product')
  @IsUUID()
  variant?: string;

  @ApiProperty({ description: 'Quantity of this item in the cart' })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;

}
