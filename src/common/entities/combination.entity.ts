import {
  Entity,
  ManyToOne,
  Unique,
} from "typeorm";
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { Option } from "./option.entity";
import { Variant } from "./variant.entity";

// @Unique(['option','variant'])
@Entity()
export class Combination extends CommonEntity {
  @ApiProperty({ 
    description: 'The option this combination references' 
    ,type: () => Option
  })
  @ManyToOne(() => Option, (option) => option.combinations)
  option: Option;

  @ApiProperty({ 
    description: 'The variant this combination belongs to',
    type: () => Variant 
  })
  @ManyToOne(() => Variant, (variant) => variant.combinations)
  variant: Variant;
}
