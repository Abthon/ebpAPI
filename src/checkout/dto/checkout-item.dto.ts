import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsUUID, Min } from "class-validator";
import { RequiredIfPropertyMissing } from "src/common/validators/required-if.validator";

export class CheckoutItemDto {
    @ApiProperty({
      description: 'The ID of the product being purchased (if not a variant)', required: false,
      example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
    })
    @RequiredIfPropertyMissing('variant')
    @IsUUID()
    product?: string;

    @ApiProperty({
      description: 'The ID of the variant being purchased (if not a regular product)', required: false,
      example: 'e7a94d15-91d7-4f41-bc99-f657cd42e4f2'
    })
    @RequiredIfPropertyMissing('product')
    @IsUUID()
    variant?: string;
  
    @ApiProperty({
      description: 'Total price of the product or products being purchased',
      example: 499.99
    })
    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;
  
    @ApiProperty({
      description: 'The quantity of the product being purchased',
      example: 2
    })
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    amount: number;
  }
  