import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from 'src/common/entities/common.entity';
import { User } from 'src/common/entities/user.entity';

@Entity()
export class FileDraft extends CommonEntity {
    @ApiProperty({ type: () => User })
    @ManyToOne(() => User)
    @JoinColumn()
    user: User;
  
    @ApiProperty({ nullable: true })
    @Column({ nullable: true })
    image: string;

    @ApiProperty({ nullable: true })
    @Column({ nullable: true })
    uploadUuid: string;
}