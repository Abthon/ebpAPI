import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseStatus } from 'src/common/constants';

export class ApprovalUserDto {

    @ApiProperty({
    description: 'Status of the user',
    example: BaseStatus.ACTIVE,
    })
    @IsEnum(BaseStatus)
    @IsOptional()
    status: BaseStatus

}
