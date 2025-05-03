import { Column, Entity, OneToMany } from 'typeorm';
import { CommonEntity } from './common.entity';
import 'reflect-metadata';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Shop } from './shop.entity';
import { Cart } from './cart.entity';
import { Wishlist } from './wishlist.entity';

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

    @ApiProperty({ type: () => Shop })
    @OneToMany(() => Shop, (shop) => shop.user)
    shops: Shop[];

    @ApiProperty({ 
      description: 'Cart items owned by this user',
      type: () => [Cart]  
    })
    @OneToMany(() => Cart, (cart) => cart.owner)
    carts: Cart[];

    @ApiProperty({ 
        description: 'Wishlist items owned by this user',
        type: () => [Wishlist]  // Use lazy loading with a function
      })
      @OneToMany(() => Wishlist, (wishlist) => wishlist.owner)
      wishlists: Wishlist[];
}