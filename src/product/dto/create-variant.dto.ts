import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { CreateCombinationDto } from './create-combination.dto';
import { Product } from 'src/common/entities/product.entity';

export class CreateVariantDto {
  @ApiProperty({
    description: 'Variant price',
    example: 999.99
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Discounted price',
    example: 899.99,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @ApiProperty({
    description: 'Variant image URL',
    example: 'https://example.com/images/red-iphone-13-pro.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({
    description: 'Option combinations for this variant',
    type: [CreateCombinationDto],
    example: [{ option: '123e4567-e89b-12d3-a456-426614174000' }]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCombinationDto)
  combinations?: CreateCombinationDto[];


  product?: Product;
  id?: string
  updatedAt?: string
  createdAt?: string
  deletedAt?: string
}
