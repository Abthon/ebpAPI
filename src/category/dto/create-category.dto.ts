import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Electronics'
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Category description',
    example: 'All electronic devices and accessories',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Upload UUID for draft images',
    example: 'd9213024-95fd-4d7e-ac30-1eac74c737e9',
    required: false
  })
  @IsOptional()
  @IsString()
  uploadUuid?: string;

  @ApiProperty({
    description: 'Whether the category is active',
    example: true,
    default: true,
    required: false
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiProperty({
    description: 'Parent category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsUUID()
  parentCategoryId?: string;
} 