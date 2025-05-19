import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateWarrantyDto {
  @ApiProperty({
    description: 'Whether this warranty is approved',
    example: false,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  approved?: boolean;

  @ApiProperty({
    description: 'What this warranty covers',
    example: 'Parts and labor for manufacturing defects'
  })
  @IsNotEmpty()
  @IsString()
  covers: string;

  @ApiProperty({
    description: 'Title of the warranty',
    example: 'Standard 1-Year Limited Warranty'
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'What this warranty does not cover',
    example: 'Physical damage, water damage, unauthorized repairs'
  })
  @IsNotEmpty()
  @IsString()
  doesNotCover: string;

  @ApiProperty({
    description: 'Duration of the warranty in days',
    example: 365
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  numberOfDays: number;

  @ApiProperty({
    description: 'Contact information for warranty claims',
    example: 'warranty@example.com or call 1-800-WARRANTY'
  })
  @IsNotEmpty()
  @IsString()
  contactInformation: string;

  @ApiProperty({
    description: 'Product ID this warranty is for',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNotEmpty()
  @IsUUID()
  product: string;
}
