import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNotEmpty, IsNotEmptyObject, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ProductType } from 'src/common/entities/product.entity';
import { TagDto } from './create-tag.dto';
import { Type } from 'class-transformer';
import { CreateGroupDto } from './create-group.dto';
import { ValidateNested } from 'class-validator';
import { CreateInventoryDto } from './create-inventory.dto';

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
  @IsOptional()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Short product description for listings',
    example: 'Advanced iPhone with Pro camera system'
  })
  @IsOptional()
  @IsString()
  shortDescription: string;

  @ApiProperty({
    description: 'Minimum order quantity',
    example: 1,
    default: 1
  })
  @IsNotEmpty()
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
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsNotEmpty()
  @IsUUID()
  category: string;

  @ApiProperty({
    description: 'Shop ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNotEmpty()
  @IsUUID()
  shop: string;
  
  static readonly SHOP_FIELD = 'shop';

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
    example: 'iphone-13-pro.jpg',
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

  @ApiProperty({
    description: 'Multiple tags',
    example: [{name:'latest'},{name:'white'},{name:'warranty'}]
  })
  @IsOptional()
  @IsArray()
  tag: TagDto[];

  @ApiProperty({
    description: 'Upload UUID for draft images',
    example: 'd9213024-95fd-4d7e-ac30-1eac74c737e9',
    required: false
  })
  @IsOptional()
  @IsString()
  uploadUuid?: string;

  // @ApiProperty({
  //   description: 'Options for this group',
  //   example: [
  //   {
  //     name: 'color', 
  //     options: [
  //       {name: 'red'},
  //       {name: 'blue'}, 
  //     ]
  //   }, 
  //   {
  //     name: 'size',  
  //     options: [
  //     {name: 'medium'},
  //     {name: 'large'} 
  //     ]
  //   }
  // ]})
  // @IsOptional()
  // @IsArray()
  // @ValidateNested({ each: true })
  // @Type(() => CreateGroupDto)
  // groups?: CreateGroupDto[];

  @ApiProperty({
    description: 'Option combinations for this variant',
    type: CreateInventoryDto,
  })
  @IsNotEmptyObject()
  @ValidateNested({ each: true })
  @Type(() => CreateInventoryDto)
  inventory?: CreateInventoryDto;

}
