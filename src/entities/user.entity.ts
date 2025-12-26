import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Vote } from './vote.entity';
import { UserPerformance } from './user-performance.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl: string;

  @Column({ name: 'secret_number', length: 50 })
  secretNumber: string; // Lưu string để giữ số 0 ở đầu

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relation: Những phiếu người này đã BẦU (là voter)
  @OneToMany(() => Vote, (vote) => vote.voter)
  votesCast: Vote[];

  // Relation: Những phiếu người này NHẬN ĐƯỢC (là candidate)
  @OneToMany(() => Vote, (vote) => vote.candidate)
  votesReceived: Vote[];

  @OneToMany(() => UserPerformance, (up) => up.user)
  userPerformances: UserPerformance[];
}
