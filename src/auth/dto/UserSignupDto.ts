import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { IsValidPhoneNumber } from "src/common/decorators/IsValidPhoneNumber";

export class UserSignupDto {

  @ApiProperty({
    description: 'phone number',
    example: 'Abebe',
  })
  @IsString()
  @IsNotEmpty()
  name: string;


  @ApiProperty({
    example: '923621874',
    description: 'phone number',
  })
  @IsNotEmpty()
  @IsValidPhoneNumber()
  phoneNumber: string;

}
