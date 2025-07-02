import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, IsUUID } from 'class-validator';

export class MoveToCartDto {
  @ApiProperty({
    description: 'The ID of the guest user (if no authenticated user)', required: false,
    example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
  })
  @IsOptional()
  @IsUUID()
  guest?: string;

  @ApiProperty({ description: 'Quantity of this item in the wishlist', required: false })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity?: number;
}