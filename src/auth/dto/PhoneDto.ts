import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";
import { IsValidPhoneNumber } from "src/common/decorators/IsValidPhoneNumber";

export class PhoneDto {
    @ApiProperty({
      description: 'Valid Phone Number',
      example: '923621874',
    })
    @IsNotEmpty()
    @IsValidPhoneNumber()
    phoneNumber: string;

}
