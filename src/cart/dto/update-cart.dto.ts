import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartDto {
  @ApiProperty({ description: 'Quantity of this item in the cart', required: false })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity?: number;
}
