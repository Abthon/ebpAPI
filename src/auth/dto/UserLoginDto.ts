import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { IsValidPhoneNumber } from "src/common/decorators/IsValidPhoneNumber";
import { ReferenceFieldFromDto } from "src/common/decorators/reference-field-from-dto.decorator";
import { PhoneDto } from "./PhoneDto";

export class UserLoginDto {
    @ApiProperty({
      description: 'phone number',
      example: '923621874',
    })
    @IsNotEmpty()
    @IsValidPhoneNumber()
    phoneNumber: string;
    // @ReferenceFieldFromDto(PhoneDto)
    // phoneNumber: string;

    @ApiProperty({
      description: 'OTP',
      example: '123456',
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
