import {
  Entity,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn
} from "typeorm";
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Variant } from "./variant.entity";
import { User } from "./user.entity";

@Entity()
export class Cart extends CommonEntity {
  @ApiHideProperty()
  @ManyToOne(() => User, (user) => user.carts, { onDelete: "CASCADE" })
  user: User;

  @ApiProperty({ description: 'Quantity of this item in the cart' })
  @Column({ default: 1 })
  quantity: number;
  
  @ApiHideProperty()
  @ManyToOne(() => Product, (product) => product.carts, {
    onDelete: "CASCADE",
    nullable: true
  })
  product: Product;
  
  @ApiHideProperty()
  @ManyToOne(() => Variant, (variant) => variant.carts, {
    onDelete: "CASCADE",
    nullable: true
  })
  variant: Variant;
  
  @ApiProperty({ description: 'When this cart item was created' })
  @CreateDateColumn()
  createdAt: Date;
}

