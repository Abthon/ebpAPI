import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateProductDto } from './create-product.dto';
import { ProductStatus } from 'src/common/entities/product.entity';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @ApiProperty({ 
    description: 'Product status',
    enum: ProductStatus,
    required: false
  })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
} 