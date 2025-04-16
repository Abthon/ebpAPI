import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ProductStatus, ProductType } from '../../common/entities/product.entity';

export class CreateProductDto {
  @ApiProperty({
    description: 'Product name',
    example: 'iPhone 13 Pro'
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Full product description',
    example: 'The latest iPhone with advanced features, including a better camera and longer battery life.'
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Short product description for listings',
    example: 'Advanced iPhone with Pro camera system'
  })
  @IsNotEmpty()
  @IsString()
  shortDescription: string;

  @ApiProperty({
    description: 'Minimum order quantity',
    example: 1,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  minimumOrder?: number;

  @ApiProperty({
    description: 'Product price',
    example: 999.99
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Maximum price (for variable products)',
    example: 1299.99,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maximumPrice?: number;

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
    description: 'Shop ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNotEmpty()
  @IsString()
  shopId: string;

  @ApiProperty({
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({
    description: 'Product type',
    enum: ProductType,
    example: ProductType.SIMPLE,
    default: ProductType.SIMPLE
  })
  @IsOptional()
  @IsEnum(ProductType)
  type?: ProductType;

  @ApiProperty({
    description: 'Product image URL',
    example: 'https://example.com/images/iphone-13-pro.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({
    description: 'Product stock quantity',
    example: 100,
    default: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;
} 