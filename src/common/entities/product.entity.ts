import { 
  Entity,
  Column,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from './shop.entity';
import { Category } from './category.entity';
import { MoneyColumnDecorator } from '../decorators/monetary-decorator';
import { Tag } from './tag.entity';
import { Warranty } from './warranty.entity';
import { Group } from './group.entity';
import { Variant } from './variant.entity';
import { ProductPicture } from './product_picture.entity';
import { Inventory } from './inventory.entity';
import { Cart } from './cart.entity';
import { Wishlist } from './wishlist.entity';
import { CheckoutItem } from './checkout_item.entity';

export enum ProductType {
  SIMPLE = 'simple',
  VARIABLE = 'variable',
}

export enum ProductStatus {
  APPROVED = 'Approved',
  PENDING = 'Pending',
  BLOCKED = 'Blocked',
}

@Entity()
export class Product extends CommonEntity {
  @ApiProperty()
  @Column({
    nullable: false,
  })
  name: string;

  @ApiProperty()
  @Column({
    nullable:true
  })
  description: string;

  @ApiProperty()
  @Column({
    nullable:true
  })
  shortDescription: string;

  @ApiProperty()
  @Column({
    default: 1,
  })
  minimumOrder: number;

  @ApiProperty()
  @MoneyColumnDecorator()
  price: number;

  @ApiProperty()
  @MoneyColumnDecorator()
  maximumPrice: number;

  @ApiProperty()
  @MoneyColumnDecorator()
  discountPrice: number;

  @ApiProperty()
  @Column({
    type: 'enum',
    enum: ProductType,
    default: ProductType.SIMPLE,
  })
  type: ProductType;

  @ApiProperty()
  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.PENDING,
  })
  status: ProductStatus;

  @ApiProperty()
  @Column({ default: false })
  isFeatured: boolean;
  
  @ApiProperty()
  @Column({
    nullable: true
  })
  image: string;

  @ApiProperty()
  @Column({
    type: "int",
    default: 0
  })
  stock: number;

  @ApiProperty({ type: () => Shop })
  @ManyToOne(() => Shop, shop => shop.products)
  @JoinColumn({ name: 'shop' })
  shop: Shop;
  
  @ApiProperty({ type: () => Category })
  @ManyToOne(() => Category, category => category.products)
  @JoinColumn({ name: 'category' })
  category: Category;

  @ApiProperty({ type: () => Tag })
  @OneToMany(() => Tag, tag => tag.product, { cascade: true })
  @JoinColumn({})
  tag: Tag[];

  @ApiProperty({ type: () => ProductPicture })
  @OneToMany(() => ProductPicture, ProductPicture => ProductPicture.product, { cascade: true})
  @JoinColumn({})
  productPicture: ProductPicture[];
  
  @ApiProperty({ 
    description: 'Product warranties', 
    type: () => Warranty
  })
  @OneToMany(() => Warranty, (warranty) => warranty.product, { cascade: true })
  warranty: Warranty[];

  @ApiProperty({ 
    description: 'Product variation groups',
    type: () => [Group]
  })
  @OneToMany(() => Group, (group) => group.product, { cascade: true })
  group: Group[];

  @ApiProperty({ 
    description: 'Product variants (for variable products)',
    type: () => [Variant]
  })
  @OneToMany(() => Variant, (variant) => variant.product, { cascade: true })
  variants: Variant[];

  @ApiProperty({ 
    description: 'Product inventory information',
    type: () => Inventory
  })
  @OneToOne(() => Inventory, inventory => inventory.product, { 
    nullable: true,
    cascade: true 
  })
  inventory: Inventory;

  @ApiProperty({ 
    description: 'Cart items containing this product',
    type: () => [Cart] 
  })
  @OneToMany(() => Cart, (cart) => cart.product)
  carts: Cart[];

  @ApiProperty({ 
    description: 'Wishlist items containing this product',
    type: () => [Wishlist]  
  })
  @OneToMany(() => Wishlist, (wishlist) => wishlist.product)
  wishlists: Wishlist[];

  @ApiProperty({type: () => (CheckoutItem)})
  @OneToMany(() => CheckoutItem, CheckoutItem => CheckoutItem.product, { cascade: true})
  checkoutItem: CheckoutItem[];
} 