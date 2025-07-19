import {
    Column,
  Entity,
  JoinColumn,
  ManyToOne,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Checkout } from "./checkout.entity";
import { Product } from "./product.entity";
import { MoneyColumnDecorator } from "../decorators/monetary-decorator";
import { Variant } from "./variant.entity";

@Entity()
export class CheckoutItem extends CommonEntity {
    @ApiProperty()
    @MoneyColumnDecorator()
    price: number;
    
    @ApiProperty()
    @Column({
        default: 1,
    })
    amount: number;

    @ApiProperty({ 
        description: 'The checkout this item belongs to',
        type: () => Checkout
    })
    @ManyToOne(() => Checkout, (Checkout) => Checkout.checkoutItem, { onDelete: 'CASCADE' })
    @JoinColumn({})
    checkout: Checkout;
    

    @ApiProperty({ 
        description: 'The product associated with this checkout item',
        type: () => Product
    })
    @ManyToOne(() => Product, (Product) => Product.checkoutItem, {
        onDelete: "CASCADE",
        nullable: true,
        eager: true
      })
    @JoinColumn({})
    product: Product;

    @ApiProperty({ 
        description: 'The product variant associated with this checkout item',
        type: () => Variant
    })
    @ManyToOne(() => Variant, (Variant) => Variant.checkoutItem, {
        onDelete: "CASCADE",
        nullable: true,
        eager: true
      })
    @JoinColumn({})
    variant: Variant;
}