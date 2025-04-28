import { 
    Entity,
    Column,
    ManyToOne,
    JoinColumn,
    OneToMany
  } from 'typeorm';
  import { ApiProperty } from '@nestjs/swagger';
  import { Group } from './group.entity';
  import { CommonEntity } from './common.entity';
import { Combination } from './combination.entity';
  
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
    @JoinColumn()
    group: Group;

    @ApiProperty({ description: 'The option this combination references' })
    @OneToMany(() => Combination,(combination) => combination.option, {cascade: true})
    combination: Combination[];
  } 