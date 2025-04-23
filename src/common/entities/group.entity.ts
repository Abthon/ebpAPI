import {
    Entity,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Repository
  } from 'typeorm';
  import { ApiProperty } from '@nestjs/swagger';
  import { Product } from './product.entity';
  import { Option } from './option.entity';
  import { CommonEntity } from './common.entity';
  
  @Entity()
  export class Group extends CommonEntity {
    @ApiProperty({ description: 'Group name (e.g., color, size)' })
    @Column()
    name: string;
    
    @ApiProperty({ 
      description: 'The product this group belongs to',
      type: () => Product 
    })
    @ManyToOne(() => Product, (product) => product.groups)
    @JoinColumn()
    product: Product;
  
    @ApiProperty({ 
      description: 'Options in this group',
      type: () => [Option] 
    })
    @OneToMany(() => Option, (option) => option.group, { cascade: true, eager:true })
    options: Option[];
  } 