import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartDto {
  @ApiProperty({ description: 'Quantity of this item in the cart', required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number;
}
