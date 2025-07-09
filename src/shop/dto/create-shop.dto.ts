import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';
import { ShopStatus } from 'src/common/constants';

export class CreateShopDto {
  @ApiProperty({
    description: 'Unique name of the store',
    example: 'Tech Haven',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Optional description of the store',
    example: 'We sell premium tech gadgets and accessories.',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Store address',
    example: '123 Main Street, Suite 400',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    description: 'Latitude coordinate of the store location',
    example: 37.7749,
  })
  @IsOptional()
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate of the store location',
    example: -122.4194,
  })
  @IsOptional()
  @IsNumber()
  longitude: number;

  @ApiProperty({
    description: 'Country where the store is located',
    example: 'United States',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Phone number for store contact',
    example: '0923621874',
  })
  @IsNotEmpty()
  @IsString()
  phoneNumber: string;

  @ApiProperty({
    description: 'Contact email for the store',
    example: 'tibesolomon7@gmail.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'City where the store is located',
    example: 'Addis Ababa',
  })
  @IsNotEmpty()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'If an amdin, send a userId to create a shop for a user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  userId?: string
  
  user: string

  status?: ShopStatus;


}
