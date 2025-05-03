import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartDto {
  @ApiProperty({
    description: 'Quantity of item in the cart',
    example: 1,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number;
}
