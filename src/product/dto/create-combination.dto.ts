import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { Variant } from 'src/common/entities/variant.entity';

export class CreateCombinationDto {
  @IsNotEmpty()
  @IsUUID()
  option: string;
  variant?: Variant;
  id?: string
  updatedAt?: string
  createdAt?: string
  deletedAt?: string
}
