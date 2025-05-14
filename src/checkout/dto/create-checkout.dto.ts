import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";
import { CheckoutStatus } from "src/common/constants";
import { CheckoutItemDto } from "./checkout-item.dto";
import { Type } from "class-transformer";

export class CreateCheckoutDto {
    @ApiProperty({
      description: 'Full name of the customer placing the order',
      example: 'Tibebe Solomon'
    })
    @IsNotEmpty()
    @IsString()
    name: string;
  
    @ApiProperty({
      description: 'Phone number of the customer',
      example: '911223344'
    })
    @IsNotEmpty()
    @IsString()
    phoneNumber: string;
  
    @ApiProperty({
      description: 'City where the product should be delivered',
      example: 'Addis Ababa'
    })
    @IsNotEmpty()
    @IsString()
    city: string;
  
    @ApiProperty({
      description: 'Country where the product should be delivered',
      example: 'Ethiopia'
    })
    @IsNotEmpty()
    @IsString()
    country: string;
  
    @ApiProperty({
      description: 'The current status of the checkout process',
      enum: CheckoutStatus,
      example: CheckoutStatus.ORDERED,
      default: CheckoutStatus.ORDERED
    })
    @IsOptional()
    @IsEnum(CheckoutStatus)
    status?: CheckoutStatus;
  
    @ApiProperty({
      description: 'The full delivery address for shipping the order',
      example: '123 Main Street, Bole Sub-city, Addis Ababa'
    })
    @IsNotEmpty()
    @IsString()
    deliveryAddress: string;
  
    @ApiProperty({
      description: 'The payment method selected by the customer',
      example: 'CASH ON DELIVERY'
    })
    @IsNotEmpty()
    @IsString()
    paymentMethod: string;

    @ApiProperty({ description: 'List of items to checkout', type: [CheckoutItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CheckoutItemDto)
    items: CheckoutItemDto[];
  }
  