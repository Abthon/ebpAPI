import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Inventory } from "./inventory.entity";
import { Combination } from "./combination.entity";
import { Cart } from "./cart.entity";
import { Wishlist } from "./wishlist.entity";
import { CheckoutItem } from "./checkout_item.entity";

@Entity()
export class Variant extends CommonEntity {

  @ApiProperty({ description: 'Variant price' })
  @Column({
    type: "decimal",
    precision: 15,
    scale: 2,
  })
  price: number;
  
  @ApiProperty({ description: 'Discounted price' })
  @Column({
    type: "decimal",
    precision: 15,
    scale: 2,
    nullable: true
  })
  discountPrice: number;

  @ApiProperty({ type: () => Inventory })
  @OneToOne(() => Inventory, inventory => inventory.variant, { cascade: true })
  inventory: Inventory;

  // TODO: ENFORCE UNIQUE COMBINATIONS
  @ApiProperty({ type: () => Combination })
  @OneToMany(() => Combination, (combination) => combination.variant, { cascade: true })
  combinations: Combination[];

  @ApiProperty({ type: () => Product })
  @OneToMany(() => Cart, (cart) => cart.variant)
  carts: Cart[];

  @ApiProperty({ type: () => Wishlist })
  @OneToMany(() => Wishlist, (wishlist) => wishlist.variant)
  wishlists: Wishlist[];

  @ApiProperty({ type: () => Product })
  @ManyToOne(() => Product, (product) => product.variants, {onDelete: 'CASCADE'})
  product: Product;

  @ApiProperty({type: () => CheckoutItem})
  @OneToMany(() => CheckoutItem, CheckoutItem => CheckoutItem.variant, { cascade: true})
  checkoutItem: CheckoutItem[];

}
