import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateCombinationDto {
  @ApiProperty({
    description: 'Option ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsUUID()
  option: string;

  @ApiProperty({
    description: 'Variant ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsUUID()
  variant: string;
}
