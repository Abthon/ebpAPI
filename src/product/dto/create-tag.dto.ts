import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class TagDto {

  @ApiProperty({
    description: 'Product name',
  })
  @IsNotEmpty()
  @IsString()
  name: string;
}
