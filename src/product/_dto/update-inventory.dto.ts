import { ApiProperty, } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { BackorderTypes } from 'src/common/entities/inventory.entity';


export class UpdateInventoryDto {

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
  //   description: 'Product ID to update association',
  //   required: false
  // })
  // @IsOptional()
  // @IsUUID()
  // product?: string;

  // @ApiProperty({
  //   description: 'Variant ID to update association',
  //   required: false
  // })
  // @IsOptional()
  // @IsUUID()
  // variant?: string;
}
