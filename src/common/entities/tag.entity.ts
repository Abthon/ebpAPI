import {
    Entity,
    Column,
    ManyToOne,
  } from "typeorm";

import { Product } from "./product.entity";
import { CommonEntity } from "./common.entity";
  
  @Entity()
  export class Tag extends CommonEntity {
    @Column()
    name: string;

    @ManyToOne(() => Product, (product) => product.tag, {
      onDelete: "CASCADE",
    })
    product: Product;
  }