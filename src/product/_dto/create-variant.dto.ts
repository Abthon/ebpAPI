import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNotEmptyObject, IsNumber, IsOptional, IsUUID, Min, ValidateNested } from 'class-validator';
import { CreateInventoryDto } from './create-inventory.dto';
import { CreateCombinationDto } from './create-combination.dto';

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
    description: 'Product ID (required if not associated with a variant)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsNotEmpty()
  @IsUUID()
  product: string;

  @ApiProperty({
    description: 'Option combinations for this variant',
    type: CreateInventoryDto,
  })
  @IsNotEmptyObject()
  @ValidateNested({ each: true })
  @Type(() => CreateInventoryDto)
  inventory: CreateInventoryDto;

  @ApiProperty({
    description: 'Option combinations for this variant',
    type: [CreateCombinationDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCombinationDto)
  combinations?: CreateCombinationDto[];
}
