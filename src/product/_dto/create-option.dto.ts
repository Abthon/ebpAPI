import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateOptionDto {

  @ApiProperty({
    description: 'Group ID',
    example: 'Red'
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Group ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsUUID()
  group: string;
} 


export class CreateOptionNameDto {

  @ApiProperty({
    description: 'Group ID',
    example: 'Red'
  })
  @IsNotEmpty()
  @IsString()
  name: string;
} 