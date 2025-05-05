import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { BackorderTypes } from 'src/common/entities/inventory.entity';

export class CreateInventoryDto {

  // @ApiProperty({
  //   description: 'Stock keeping unit',
  //   example: 'RED-IPHONE-L'
  // })
  // @IsNotEmpty()
  // @IsString()
  // sku: string;

  @ApiProperty({
    description: 'Available quantity',
    example: 100,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stockQuantity?: number;

  @ApiProperty({
    description: 'Threshold for low stock warning',
    example: 5,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  lowStockThreshold: number;

  @ApiProperty({
    description: 'Backorder policy',
    enum: BackorderTypes,
    example: BackorderTypes.DO_NOT_ALLOW,
    default: BackorderTypes.DO_NOT_ALLOW
  })
  @IsOptional()
  @IsEnum(BackorderTypes)
  allowBackorder: BackorderTypes;

  @ApiProperty({
    description: 'Quantity per unit',
    example: 1,
    default: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantityPerUnit: number;

  @ApiProperty({
    description: 'Weight per unit',
    example: 0.5,
    default: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  unitWeight: number;

  @ApiProperty({
    description: 'Minimum order quantity allowed',
    example: 1,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  allowedMinimumOrder: number;

  // @ApiProperty({
  //   description: 'Product ID (required if not associated with a variant)',
  //   example: '123e4567-e89b-12d3-a456-426614174000',
  //   required: false
  // })
  // @IsOptional()
  // @IsUUID()
  // product?: string;

  // @ApiProperty({
  //   description: 'Variant ID (required if not associated with a product directly)',
  //   example: '123e4567-e89b-12d3-a456-426614174000',
  //   required: false
  // })
  // @IsOptional()
  // @IsUUID()
  // variant?: string;
}
