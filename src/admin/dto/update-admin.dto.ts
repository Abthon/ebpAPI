import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { Gender } from "src/common/constants";

export class UpdateAdminDto {
    
    @ApiProperty({
    description: 'Gender of the admin (required)',
    enum: Gender,
    example: Gender.MALE,
    })
    @IsEnum(Gender)
    @IsNotEmpty()
    gender: Gender;

    @ApiProperty({
        description: 'name',
        example: 'Abebe',
    })
    @IsNotEmpty()
    @IsString()
    name: string;
}
