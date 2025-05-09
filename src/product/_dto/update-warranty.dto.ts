import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class UpdateWarrantyDto {
  @ApiProperty({
    description: 'Whether this warranty is approved',
    example: true,
    required: false
  })
  @IsOptional()
  @IsBoolean()
  approved?: boolean;

  @ApiProperty({
    description: 'What this warranty covers',
    example: 'Parts and labor for manufacturing defects',
    required: false
  })
  @IsOptional()
  @IsString()
  covers?: string;

  @ApiProperty({
    description: 'Title of the warranty',
    example: 'Extended 2-Year Warranty',
    required: false
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'What this warranty does not cover',
    example: 'Physical damage, water damage, unauthorized repairs',
    required: false
  })
  @IsOptional()
  @IsString()
  doesNotCover?: string;

  @ApiProperty({
    description: 'Duration of the warranty in days',
    example: 730,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  numberOfDays?: number;

  @ApiProperty({
    description: 'Contact information for warranty claims',
    example: 'warranty@example.com or call 1-800-WARRANTY',
    required: false
  })
  @IsOptional()
  @IsString()
  contactInformation?: string;

  @ApiProperty({
    description: 'Product ID this warranty is for',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false
  })
  @IsOptional()
  @IsUUID()
  product?: string;
}
