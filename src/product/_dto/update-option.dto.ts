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
  
  @ApiProperty({
    description: 'Group ID this option belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsUUID()
  group?: string;
}
