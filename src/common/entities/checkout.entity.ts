import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { CheckoutItem } from "./checkout_item.entity";
import { CheckoutStatus, PaymentMethod } from "../constants";
import { User } from "./user.entity";

@Entity()
export class Checkout extends CommonEntity {
  @ApiProperty()
  @Column({
    nullable: false,
  })
  name: string;

  @ApiProperty()
  @Column({
    nullable: false,
  })
  phoneNumber: string;

  @ApiProperty()
  @Column({
    nullable: false,
  })
  city: string;

  @ApiProperty()
  @Column({
    nullable: false,
  })
  country: string;

  @ApiProperty()
  @Column({
    nullable: false,
  })
  deliveryAddress: string;

  @ApiProperty()
  @Column({
    nullable: false,
    default: PaymentMethod.COD,
  })
  paymentMethod: string;

  @ApiProperty({ enum: CheckoutStatus, default: CheckoutStatus.ORDERED })
  @Column({
      type: "enum",
      enum: CheckoutStatus,
      default: CheckoutStatus.ORDERED,
  })
  status: CheckoutStatus;

  @ApiProperty()
  @Column({
    nullable: true,
  })
  guest: string;
  
  @ApiProperty({ type: () => User })
    @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: true })
    @JoinColumn({ name: 'user' })
    user: User;

  @ApiProperty({ 
    description: 'List of items in the checkout (each referencing a product)',
    type: () => CheckoutItem
  })
    @OneToMany(() => CheckoutItem, (CheckoutItem) => CheckoutItem.checkout, { cascade: true, eager: true })
    checkoutItem: CheckoutItem[];
}