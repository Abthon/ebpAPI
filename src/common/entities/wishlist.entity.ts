// src/common/entities/wishlist.entity.ts
import {
    Entity,
    ManyToOne,
    CreateDateColumn,
    Index,
    Unique
  } from "typeorm";
  import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
  import { CommonEntity } from './common.entity';
  import { Product } from "./product.entity";
  import { Variant } from "./variant.entity";
  import { User } from "./user.entity";
  
@Unique(['user', 'product'])
@Unique(['user', 'variant'])
  @Entity()
  export class Wishlist extends CommonEntity {
    @ApiHideProperty()
    @ManyToOne(() => User, (user) => user.wishlists, { onDelete: "CASCADE" })
    user: User;
  
    @ApiHideProperty()
    @ManyToOne(() => Product, (product) => product.wishlists, {
      onDelete: "CASCADE",
      nullable: true
    })
    product: Product;
  
    @ApiHideProperty()
    @ManyToOne(() => Variant, (variant) => variant.wishlists, {
      onDelete: "CASCADE",
      nullable: true
    })
    variant: Variant;

  }