import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { Vote } from './vote.entity';

@Entity('awards')
export class Award {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ name: 'max_votes', default: 3 })
    maxVotes: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    // Relation: Các phiếu bầu thuộc giải thưởng này
    @OneToMany(() => Vote, (vote) => vote.award)
    votes: Vote[];
}
