import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class TagDto {
  @ApiProperty({
    description: 'Name of the tag',
    example: 'Featured'
  })
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class CreateTagDto {
  @ApiProperty({
    description: 'Name of the tag',
    example: 'Featured'
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Product ID this tag belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNotEmpty()
  @IsUUID()
  product: string;
}
