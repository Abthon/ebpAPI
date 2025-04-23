import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateOptionDto } from './create-option.dto';

export class CreateGroupDto {
//   @ApiProperty({
//     description: 'Group name (e.g., color, size)',
//     example: 'Size'
//   })
  @IsNotEmpty()
  @IsString()
  name: string;

//   @ApiProperty({
//     description: 'Options for this group',
//     type: [CreateOptionDto],
//     example: [{ name: 'Small' }, { name: 'Medium' }, { name: 'Large' }]
//   })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options?: CreateOptionDto[];
} 