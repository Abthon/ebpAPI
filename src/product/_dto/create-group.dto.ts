import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { CreateOptionNameDto } from './create-option.dto';

export class CreateGroupDto {
  @ApiProperty({
    description: 'Group name (e.g., Color, Size)',
    example: 'Color'
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNotEmpty()
  @IsUUID()
  product: string;

  @ApiProperty({
    description: 'Options in this group',
    type: [CreateOptionNameDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionNameDto)
  options?: CreateOptionNameDto[];
} 