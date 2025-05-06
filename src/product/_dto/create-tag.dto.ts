import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class TagDto {

  
  @IsNotEmpty()
  @IsString()
  name: string;
}
