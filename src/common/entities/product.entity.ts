import { 
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
  ManyToOne,
} from "typeorm";
import { CommonEntity } from './common.entity';
import { ApiProperty } from "@nestjs/swagger";
import { Shop } from "./shop.entity";
import { Category } from "./category.entity";

export enum ProductType {
  SIMPLE = "simple",
  VARIABLE = "variable",
}

export enum ProductStatus {
  APPROVED = "Approved",
  PENDING = "Pending",
  BLOCKED = "Blocked",
}

@Entity()
export class Product extends CommonEntity {
  @ApiProperty()
  @Column({
    nullable: false,
  })
  name: string;

  @ApiProperty()
  @Column()
  description: string;

  @ApiProperty()
  @Column()
  shortDescription: string;

  @ApiProperty()
  @Column({
    default: 1,
  })
  minimumOrder: number;

  @ApiProperty()
  @Column({
    type: "decimal",
    precision: 15,
    scale: 2,
  })
  price: number;

  @ApiProperty()
  @Column({
    type: "decimal",
    precision: 15,
    scale: 2,
    default: 0,
  })
  maximumPrice: number;

  @ApiProperty()
  @Column({
    type: "decimal",
    precision: 15,
    scale: 2,
    nullable: true,
  })
  discountPrice: number;

  @ApiProperty()
  @Column()
  shopId: string;

  @ApiProperty()
  @Column({
    nullable: true
  })
  categoryId: string;

  @ApiProperty()
  @Column({
    type: "enum",
    enum: ProductType,
    default: ProductType.SIMPLE,
  })
  type: ProductType;

  @ApiProperty()
  @Column({
    type: "enum",
    enum: ProductStatus,
    default: ProductStatus.PENDING,
  })
  status: ProductStatus;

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

  @ManyToOne(() => Shop, shop => shop.products)
  @JoinColumn({ name: 'shopId' })
  shop: Shop;
  
  @ManyToOne(() => Category, category => category.products)
  @JoinColumn({ name: 'categoryId' })
  category: Category;
} 