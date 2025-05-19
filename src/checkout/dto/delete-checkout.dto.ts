import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class DeleteCheckoutDto {  
      @ApiProperty({
        description: 'The ID of the product being purchased (if not a variant)', required: false,
        example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
      })
      @IsOptional()
      @IsString()
      guest?: string;
}