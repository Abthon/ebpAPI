import { 
  Entity,
  Column,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from './product.entity';
import { CommonEntity } from './common.entity';

@Entity()
export class Warrant extends CommonEntity {
  @ApiProperty({ description: 'Whether this warranty is approved' })
  @Column({
    type: 'boolean',
    default: false,
  })
  warrantApproved: boolean;

  @ApiProperty({ description: 'What this warranty covers' })
  @Column()
  whatItCovers: string;

  @ApiProperty({ description: 'Title of the warranty' })
  @Column()
  title: string;

  @ApiProperty({ description: 'What this warranty does not cover' })
  @Column()
  whatItDoNotCover: string;

  @ApiProperty({ description: 'Duration of the warranty in days' })
  @Column()
  numberOfDays: number;

  @ApiProperty({ description: 'Contact information for warranty claims' })
  @Column()
  contactInformation: string;

  @ApiProperty({ 
    description: 'The product this warranty is for',
    type: () => Product // Lazy loading to resolve circular dependency
  })
  @ManyToOne(() => Product, (product) => product.warrants)
  @JoinColumn()
  product: Product;
} 