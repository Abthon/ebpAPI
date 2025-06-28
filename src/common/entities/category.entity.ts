import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from './product.entity';

@Entity()
export class Category extends CommonEntity {
  @ApiProperty({ description: 'Category name' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Category description' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Category image path' })
  @Column({ nullable: true })
  image: string;

  @ApiProperty({ description: 'Whether the category is active' })
  @Column({ default: true })
  active: boolean;

  @ApiProperty({ description: 'Parent category ID', required: false })
  @Column({ nullable: true })
  parentCategoryId: string;

  @ApiProperty({ description: 'Whether the category is active' })
  @ManyToOne(() => Category, category => category.childCategories)
  parentCategory: Category;

  @ApiProperty({ description: 'child or sub categories' })
  @OneToMany(() => Category, category => category.parentCategory)
  childCategories: Category[];

    @ApiProperty({ description: 'Products under that category' })
  @OneToMany(() => Product, product => product.category)
  products: Product[];
} 