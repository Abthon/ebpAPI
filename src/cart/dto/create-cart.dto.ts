import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { RequiredIfPropertyMissing } from 'src/common/validators/required-if.validator';

export class CreateCartDto {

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
