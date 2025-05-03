// src/common/entities/wishlist.entity.ts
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
  export class Wishlist extends CommonEntity {
    @ApiHideProperty()
    @ManyToOne(() => User, (user) => user.wishlists, { onDelete: "CASCADE" })
    @JoinColumn({ name: 'ownerId' })
    owner: User;
  
    @ApiProperty({ description: 'Owner ID (user ID)' })
    @Column({ nullable: false })
    ownerId: string;
  
    @ApiHideProperty()
    @ManyToOne(() => Product, (product) => product.wishlists, {
      onDelete: "CASCADE",
      nullable: true
    })
    @JoinColumn()
    product: Product;
  
    @ApiHideProperty()
    @ManyToOne(() => Variant, (variant) => variant.wishlists, {
      onDelete: "CASCADE",
      nullable: true
    })
    @JoinColumn()
    variant: Variant;
    
    @ApiProperty({ description: 'When this wishlist item was created' })
    @CreateDateColumn()
    createdAt: Date;
  }