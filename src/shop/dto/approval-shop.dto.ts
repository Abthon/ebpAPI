import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { ShopStatus } from 'src/common/constants';

export class ApprovalShopDto {

    @ApiProperty({
    description: 'Status of the store',
    example: ShopStatus.APPROVED,
    })
    @IsEnum(ShopStatus)
    @IsOptional()
    status: ShopStatus

    @ApiProperty({
    description: 'Verification status of the store',
    example: true,
    })
    @IsOptional()
    @IsBoolean()
    isVerified?: boolean;

}
