import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID } from "class-validator";

export class DeleteCheckoutDto {  
      @ApiProperty({
        description: 'The ID of the guest user (if no authenticated user)', required: false,
        example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
      })
      @IsOptional()
      @IsUUID()
      guest?: string;
}