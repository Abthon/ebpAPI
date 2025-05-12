import { ApiProperty } from '@nestjs/swagger';
import { 
  IsNumber, 
  IsOptional, 
  Min,
} from 'class-validator';
import { CreateInventoryDto } from './create-inventory.dto';
import { CreateCombinationDto } from './create-combination.dto';

export class UpdateVariantDto {
  @ApiProperty({
    description: 'Variant price',
    example: 999.99,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({
    description: 'Discounted price',
    example: 899.99,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

}
