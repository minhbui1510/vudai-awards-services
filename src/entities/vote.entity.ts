import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Column,
} from 'typeorm'; // Bỏ import Check
import { User } from './user.entity';
import { Award } from './award.entity';

@Entity('votes')
// Vẫn giữ Unique để 1 người không spam click bầu nhiều lần cho 1 ứng viên
@Unique('unique_vote_per_candidate_in_award', [
  'awardId',
  'voterId',
  'candidateId',
])
export class Vote {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'award_id' })
  awardId: number;

  @Column({ name: 'voter_id' })
  voterId: number;

  @Column({ name: 'candidate_id' })
  candidateId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Award, (award) => award.votes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'award_id' })
  award: Award;

  @ManyToOne(() => User, (user) => user.votesCast, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'voter_id' })
  voter: User;

  @ManyToOne(() => User, (user) => user.votesReceived, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'candidate_id' })
  candidate: User;
}
