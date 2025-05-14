import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";
import { CheckoutStatus } from "src/common/constants";

export class CheckoutStatusDto {
  
    @ApiProperty({
      description: 'The current status of the checkout process',
      enum: CheckoutStatus,
      example: CheckoutStatus.ORDERED,
      default: CheckoutStatus.ORDERED
    })
    @IsNotEmpty()
    @IsEnum(CheckoutStatus)
    status?: CheckoutStatus;

  }
  