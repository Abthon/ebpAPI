import { 
    Entity,
    Column,
    ManyToOne,
    JoinColumn
  } from 'typeorm';
  import { ApiProperty } from '@nestjs/swagger';
  import { Group } from './group.entity';
  import { CommonEntity } from './common.entity';
  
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
  } 