import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Inventory } from "./inventory.entity";
import { Combination } from "./combination.entity";
import { Cart } from "./cart.entity";
import { Wishlist } from "./wishlist.entity";

@Entity()
export class Variant extends CommonEntity {
  @ApiHideProperty()
  @ManyToOne(() => Product, (product) => product.variants)
  product: Product;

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

  @ApiProperty({ description: 'Variant image path' })
  @Column({ nullable: true })
  image: string;

  @ApiHideProperty()
  @OneToOne(() => Inventory, inventory => inventory.variant, { cascade: true })
  inventory: Inventory;

  @ApiHideProperty()
  @OneToMany(() => Combination, (combination) => combination.variant, { cascade: true })
  combinations: Combination[];

  @ApiHideProperty()
  @OneToMany(() => Cart, (cart) => cart.variant)
  carts: Cart[];

  @ApiHideProperty()
  @OneToMany(() => Wishlist, (wishlist) => wishlist.variant)
  wishlists: Wishlist[];
}
