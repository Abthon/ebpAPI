import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class FeatureProductDto {
  @ApiProperty({ 
    description: 'Product status',
    example: 'false',
    required: false
  })
  @IsNotEmpty()
  @IsBoolean()
  isFeatured: boolean;
}