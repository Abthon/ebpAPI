import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { 
  IsNotEmpty, 
  IsNotEmptyObject, 
  IsNumber, 
  IsOptional, 
  IsString, 
  IsUUID, 
  IsArray,
  Min,
  ValidateNested 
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

  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsUUID()
  product?: string;

  @ApiProperty({
    description: 'Option combinations for this variant',
    type: CreateInventoryDto,
    required: false
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateInventoryDto)
  inventory?: CreateInventoryDto;

  // This property is only for convenience and is not processed automatically
  @ApiProperty({
    description: 'Option combinations for this variant (not processed by the variant service)',
    type: [CreateCombinationDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCombinationDto)
  combinations?: CreateCombinationDto[];
}
