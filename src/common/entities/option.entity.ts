import { 
    Entity,
    Column,
    ManyToOne,
    OneToMany,
    Unique
  } from 'typeorm';
  import { ApiProperty } from '@nestjs/swagger';
  import { Group } from './group.entity';
  import { CommonEntity } from './common.entity';
import { Combination } from './combination.entity';
  
@Unique(['name','group'])
@Entity()
export class Option extends CommonEntity {
  @ApiProperty({ description: 'Option name (e.g., Red, Small)' })
  @Column()
  name: string;
    
  @ApiProperty({ 
    description: 'The group this option belongs to',
    type: () => Group 
  })
  @ManyToOne(() => Group, (group) => group.options)
  group: Group;

  @ApiProperty({ description: 'The option this combination references' })
  @OneToMany(() => Combination,(combination) => combination.option, {cascade: true})
  combinations: Combination[];
}