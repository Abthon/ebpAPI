import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateTagDto {
  @ApiProperty({
    description: 'Name of the tag',
    example: 'Featured',
    required: false
  })
  @IsOptional()
  @IsString()
  name?: string;

}
