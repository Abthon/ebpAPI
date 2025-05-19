import { IsBoolean, IsEnum, IsNotEmpty, IsUUID, validateOrReject } from "class-validator";
import { Actions } from "./_edges";
import { ApiProperty } from "@nestjs/swagger";
import { plainToInstance } from "class-transformer";

// Default Values
function generateTimestamp(): string {
  return Date.now().toString();
}

function generateDailyTimestamp(): string {
    const now = new Date();
    const [year, month, date] = [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()];
    const utcMidnight = Date.UTC(year, month, date);
    return utcMidnight.toString();
}

function generateSessionId(): string {
  return `s-${generateDailyTimestamp()}`;
}

export class SessionNodeDto {

    @ApiProperty({example: '123e4567-e89b-12d3-a456-426614174000'})
    @IsUUID()
    userId: string;

    sessionId?: string;

    timestamp?: string;

    static async validate(data: unknown): Promise<SessionNodeDto> {
        const instance = plainToInstance(SessionNodeDto, data);
        
        instance.sessionId = generateSessionId();
        instance.timestamp = generateTimestamp();

        await validateOrReject(instance);
        return instance;
    }

}

export class ProductWithActionNodeDto extends SessionNodeDto {

    @ApiProperty({example: '123e4567-e89b-12d3-a456-426614174000'})
    @IsNotEmpty()
    @IsUUID()
    productId: string;

    @ApiProperty({example: '123e4567-e89b-12d3-a456-426614174000'})
    @IsBoolean()
    isVariant?: Boolean;
    
    @ApiProperty({example: Actions.TO_VIEW})
    @IsEnum(Actions)
    action: Actions;

    static async validate(data: unknown): Promise<ProductWithActionNodeDto> {
        const instance = plainToInstance(ProductWithActionNodeDto, data);

        instance.sessionId = generateSessionId();
        instance.timestamp = generateTimestamp();

        await validateOrReject(instance);
        return instance;
    }
}