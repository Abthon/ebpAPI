import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ProductStatus } from 'src/common/entities/product.entity';

export class StatusProductDto {
  @ApiProperty({ 
    description: 'Product status',
    enum: ProductStatus,
    required: false
  })
  @IsNotEmpty()
  @IsEnum(ProductStatus)
  status: ProductStatus;
}