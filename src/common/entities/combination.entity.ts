import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Option } from "./option.entity";
import { Variant } from "./variant.entity";

@Entity()
export class Combination extends CommonEntity {
  @ApiProperty({ description: 'The option this combination references' })
  @OneToOne(() => Option)
  @JoinColumn()
  option: Option;

  @ApiProperty({ 
    description: 'The variant this combination belongs to',
    type: () => Variant 
  })
  @ManyToOne(() => Variant, (variant) => variant.combinations)
  variant: Variant;
}
