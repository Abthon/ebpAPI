import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Inventory } from "./inventory.entity";
import { Combination } from "./combination.entity";

@Entity()
export class Variant extends CommonEntity {
  @ApiProperty({ 
    description: 'The product this variant belongs to',
    type: () => Product 
  })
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

  @ApiProperty({ 
    description: 'Variant inventory information',
    type: () => Inventory
  })
  @OneToOne(() => Inventory, inventory => inventory.variant, { cascade: true })
  inventory: Inventory;

  @ApiProperty({ 
    description: 'Combinations of options that make up this variant',
    type: () => [Combination]
  })
  @OneToMany(() => Combination, (combination) => combination.variant, { cascade: true })
  combinations: Combination[];
}
