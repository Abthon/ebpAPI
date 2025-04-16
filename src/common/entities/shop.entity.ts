import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { CommonEntity } from './common.entity';
import 'reflect-metadata';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';
import { LocaitonColumnDecorator } from '../decorators/location.decorator';
import { ShopStatus }from 'src/common/constants'
import { Product } from './product.entity';
import { Announcement } from './announcement.entity';

@Entity()
export class Shop extends CommonEntity {

  @ApiProperty()
  @Column({ unique: true })
  name: string;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  logo: string;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  banner: string;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  address: string;

  @LocaitonColumnDecorator()
  latitude: number;

  @LocaitonColumnDecorator()
  longitude: number;

  @ApiProperty()
  @Column({ nullable: true })
  country: string;

  @ApiProperty()
  @Column()
  phoneNumber: string;
  
  @ApiProperty()
  @Column()
  email: string;

  @Column()
  city: string;

  @ApiProperty({ type: () => User })
  // TODO: CHANGE NULLABLE TO FALSE
  @ManyToOne(() => User, {cascade: true, nullable: true})
  @JoinColumn({ name: 'user' })
  user: User;

  @ApiProperty({ enum: ShopStatus, default: ShopStatus.PENDING })
  @Column({
    type: "enum",
    enum: ShopStatus,
    default: ShopStatus.PENDING,
  })
  status: ShopStatus;

  @Column({
    type: "boolean",
    default: false,
  })
  isVerified: boolean;

  @OneToMany(() => Product, product => product.shop)
  products: Product[];

  @OneToMany(() => Announcement, announcement => announcement.shop)
  announcements: Announcement[];
} 