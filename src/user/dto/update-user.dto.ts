import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateUserDto {
    @ApiProperty({
    description: 'phone number',
    example: 'Abebe',
    })
    @IsString()
    @IsNotEmpty()
    name: string;

}
