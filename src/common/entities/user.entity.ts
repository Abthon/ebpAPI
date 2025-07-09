import { Column, Entity, OneToMany } from 'typeorm';
import { CommonEntity } from './common.entity';
import 'reflect-metadata';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Shop } from './shop.entity';
import { Cart } from './cart.entity';
import { Wishlist } from './wishlist.entity';
import { Checkout } from './checkout.entity';
import { BaseStatus } from '../constants';

@Entity()
export class User extends CommonEntity {

    @ApiProperty()
    @Column()
    name: string;

    @ApiProperty()
    @Column({ unique:true })
    phoneNumber: string;

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({nullable:true})
    OTP: string

    @Exclude()
    @ApiProperty({ nullable: true })
    @Column({ type: 'timestamp', nullable: true })
    OTPExpires: Date

    @ApiProperty({ default: false })
    @Column({default: false })
    isPhoneNumberAuthenticated: boolean;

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

    @ApiProperty({ enum: BaseStatus, default: BaseStatus.PENDING })
    @Column({
        type: "enum",
        enum: BaseStatus,
        default: BaseStatus.PENDING,
    })
    status: BaseStatus;

    @ApiProperty({ type: () => Shop })
    @OneToMany(() => Shop, (shop) => shop.user)
    shops: Shop[];

    @ApiProperty({ type: () => Cart })
    @OneToMany(() => Cart, (cart) => cart.user)
    carts: Cart[];

    @ApiProperty({ type: () => Wishlist })    
    @OneToMany(() => Wishlist, (wishlist) => wishlist.user)
    wishlists: Wishlist[];

    @ApiProperty({ type: () => Checkout })
    @OneToMany(() => Checkout, (Checkout) => Checkout.user, { cascade: true })
    checkout: Checkout[];
}