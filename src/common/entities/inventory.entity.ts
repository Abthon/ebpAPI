import {
  Entity,
  Column,
  OneToOne,
  JoinColumn,
  Generated,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Product } from "./product.entity";
import { Variant } from "./variant.entity";

export enum BackorderTypes {
  DO_NOT_ALLOW = "do not allow",
  ALLOW = "allow",
  ALLOW_BUT_NOTIFY = "allow but notify customer"
}

@Entity()
export class Inventory extends CommonEntity {
  
  @ApiProperty({ description: 'Stock keeping unit' })
  @Column({ unique: true })
  @Generated('uuid')
  sku: string;

  @ApiProperty({ description: 'Available quantity' })
  @Column({ type: 'int', default: 1 })
  stockQuantity: number;

  @ApiProperty({ description: 'Threshold for low stock warning' })
  @Column({ type: 'int', default: 1 })
  lowStockThreshold: number;

  @ApiProperty({ 
    description: 'Backorder policy',
    enum: BackorderTypes,
    default: BackorderTypes.DO_NOT_ALLOW
  })
  @Column({
    type: 'enum',
    enum: BackorderTypes,
    default: BackorderTypes.DO_NOT_ALLOW
  })
  allowBackorder: BackorderTypes;

  @ApiProperty({ description: 'Quantity per unit' })
  @Column({ type: 'int', default: 0 })
  quantityPerUnit: number;

  @ApiProperty({ description: 'Weight per unit' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unitWeight: number;

  @ApiProperty({ description: 'Minimum order quantity allowed' })
  @Column({ type: 'int', default: 1 })
  allowedMinimumOrder: number;

  @ApiProperty({ 
    description: 'Product this inventory belongs to (if no variant)',
    type: () => Product 
  })
  @OneToOne(() => Product, product => product.inventory, {
    nullable: true,
    onDelete: 'CASCADE'
  })
  @JoinColumn()
  product: Product;

  @ApiProperty({ 
    description: 'Variant this inventory belongs to',
    type: () => Variant 
  })
  @OneToOne(() => Variant, variant => variant.inventory, {
    nullable: true,
    onDelete: 'CASCADE'
  })
  @JoinColumn()
  variant: Variant;
}
