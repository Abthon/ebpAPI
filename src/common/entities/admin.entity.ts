import { Column, Entity } from 'typeorm';
import { CommonEntity } from './common.entity';
import 'reflect-metadata';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { BaseStatus } from '../constants';

@Entity()
export class Admin extends CommonEntity {

    @ApiProperty()
    @Column()
    name: string;

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({nullable:true})
    OTP: string

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({ type: 'timestamp', nullable: true })
    OTPExpires: Date

    @ApiProperty()
    @Column({ unique: true })
    email: string;

    @ApiProperty({ default: false })
    @Column({default: false })
    isEmailAuthenticated: boolean;

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({
        nullable: true
    })
    firebaseToken: string;

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({ nullable: true })
    refreshToken: string;

    @Exclude()
    @ApiProperty()
    @Column()
    password: string;

    @ApiProperty({ enum: BaseStatus, default: BaseStatus.INACTIVE })
    @Column({
        type: "enum",
        default: BaseStatus.INACTIVE,
        enum: BaseStatus,
    })
    status: BaseStatus;
}