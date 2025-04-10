import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { IsValidPhoneNumber } from "src/common/decorators/IsValidPhoneNumber";

class BaseVerifyDto {

    @ApiProperty({
      description: 'OTP',
      example: '426189',
    })
    @IsString()
    otp: string;

    @ApiProperty({
      description: 'firebase generated token',
    })
    @IsString()
    @IsNotEmpty()
    firebaseToken: string
}

export class EmailVerifyDto extends BaseVerifyDto {
    
    @ApiProperty({
      description: 'Email',
      example: 'tibesolomon7@gmail.com',
    })
    @IsNotEmpty()
    @IsEmail()
    email: string;

}

export class PhoneVerifyDto extends BaseVerifyDto {
    
    @ApiProperty({
      description: 'Phone number',
      example: '923621874',
    })
    @IsNotEmpty()
    @IsValidPhoneNumber()
    phoneNumber: string;

}
