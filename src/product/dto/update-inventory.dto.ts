import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateInventoryDto } from './create-inventory.dto';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdateInventoryDto extends PartialType(CreateInventoryDto) {
  @ApiProperty({
    description: 'Product ID to update association',
    required: false
  })
  @IsOptional()
  @IsUUID()
  product?: string;

  @ApiProperty({
    description: 'Variant ID to update association',
    required: false
  })
  @IsOptional()
  @IsUUID()
  variant?: string;
}
