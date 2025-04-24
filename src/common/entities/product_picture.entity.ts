import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { CommonEntity } from "./common.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Product } from "./product.entity";

@Entity()
export class ProductPicture extends CommonEntity {
    @ApiProperty()
    @Column({nullable: true})
    image: string;

    @ApiProperty()
    @Column({nullable: true})
    isCoverImage: boolean;

    @ApiProperty({ type: () => Product })
    @ManyToOne(() => Product, Product => Product.productPicture, {
        onDelete: 'CASCADE',
      })
    @JoinColumn()
    product: Product;     
}