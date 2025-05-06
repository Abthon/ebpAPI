import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from './shop.entity';

@Entity()
export class Announcement extends CommonEntity {
  @ApiProperty({ description: 'The user who created the announcement' })
  @Column()
  createdBy: string;

  @ApiProperty({ description: 'The announcement message' })
  @Column({ type: 'text' })
  message: string;

  @ApiProperty({ description: 'Whether this is a global announcement' })
  @Column({ default: false })
  isGlobal: boolean;

  @ApiProperty({ description: 'The shop ID if this is a shop-specific announcement' })
  @Column({ nullable: true })
  shopId: string;

  @ApiProperty({ type: () => Shop })
  @ManyToOne(() => Shop, shop => shop.announcements)
  @JoinColumn({ name: 'shopId' })
  shop: Shop;
}