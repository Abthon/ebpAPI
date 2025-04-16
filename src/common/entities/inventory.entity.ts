import { Column, Entity } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum BackorderTypes {
  DO_NOT_ALLOW = "do not allow",
  ALLOW = "allow",
  ALLOW_BUT_NOTIFY = "allow but notify customer"
}

@Entity()
export class Inventory extends CommonEntity {
  @ApiProperty({ description: 'Stock keeping unit' })
  @Column({ unique: true })
  sku: string;

  @ApiProperty({ description: 'Available quantity' })
  @Column({ type: 'int', default: 0 })
  quantity: number;

  @ApiProperty({ description: 'Threshold for low stock warning' })
  @Column({ type: 'int', default: 5 })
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
  @Column({ type: 'int', default: 1 })
  quantityPerUnit: number;

  @ApiProperty({ description: 'Weight per unit' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unitWeight: number;

  @ApiProperty({ description: 'Minimum order quantity allowed' })
  @Column({ type: 'int', default: 1 })
  allowedMinimumOrder: number;
} 