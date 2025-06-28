import {
  Entity,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  Unique
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Variant } from "./variant.entity";
import { User } from "./user.entity";

@Unique(['user', 'product'])
@Unique(['user', 'variant'])
@Entity()
export class Cart extends CommonEntity {
  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, (user) => user.carts, { onDelete: "CASCADE", nullable: true })
  user: User;

  @ApiProperty()
  @Column({
    nullable: true,
  })
  guest: string;

  @ApiProperty({ description: 'Quantity of this item in the cart' })
  @Column({ default: 1 })
  quantity: number;
  
  @ApiProperty({ type: () => Product })
  @ManyToOne(() => Product, (product) => product.carts, {
    onDelete: "CASCADE",
    nullable: true
  })
  product: Product;
  
  @ApiProperty({ type: () => Variant })
  @ManyToOne(() => Variant, (variant) => variant.carts, {
    onDelete: "CASCADE",
    nullable: true
  })
  variant: Variant;
  
}

