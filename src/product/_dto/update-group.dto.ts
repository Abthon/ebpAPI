import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { CreateOptionDto } from './create-option.dto';

export class UpdateGroupDto {
  @ApiProperty({
    description: 'Group name (e.g., Color, Size)',
    example: 'Color',
    required: false
  })
  @IsOptional()
  @IsString()
  name?: string;

}
