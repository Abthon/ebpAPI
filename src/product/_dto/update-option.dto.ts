import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateOptionDto {
  @ApiProperty({
    description: 'Option name (e.g., Red, Small)',
    example: 'Red',
    required: false
  })
  @IsOptional()
  @IsString()
  name?: string;
  
}
