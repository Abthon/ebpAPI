import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { IsValidPhoneNumber } from "src/common/decorators/IsValidPhoneNumber";
import { ReferenceFieldFromDto } from "src/common/decorators/reference-field-from-dto.decorator";
import { PhoneDto } from "./PhoneDto";



export class BaseOtpDto {

  @ApiProperty({
    description: 'OTP',
    example: '426189',
  })
  @IsString()
  otp: string;

}


export class PhoneOtpDto extends BaseOtpDto {
    @ApiProperty({
      description: 'phone number',
      example: '923621874',
    })
    @IsNotEmpty()
    @IsValidPhoneNumber()
    phoneNumber: string;
    // @ReferenceFieldFromDto(PhoneDto)
    // phoneNumber: string;
}

export class EmailOtpDto extends BaseOtpDto {

  @ApiProperty({
    description: 'Email',
    example: 'tibesolomon7@gmail.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

}
