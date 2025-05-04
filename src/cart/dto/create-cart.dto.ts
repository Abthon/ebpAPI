import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';
import { User } from '../../common/entities/user.entity';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';

export class CreateCartDto {
  @ApiProperty({ description: 'User who owns this cart item' })
  @IsNotEmpty()
  user: User;

  @ApiProperty({ description: 'Quantity of this item in the cart' })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ description: 'Product in the cart (if not a variant)', required: false })
  @IsOptional()
  product?: Product;

  @ApiProperty({ description: 'Variant in the cart (if not a regular product)', required: false })
  @IsOptional()
  variant?: Variant;
}
