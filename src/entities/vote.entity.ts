import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Column,
} from 'typeorm';
import { User } from './user.entity';
import { Award } from './award.entity';
import { PerformanceEntity } from './performance.entity';
@Entity('votes')
// Case 1: Bầu cho NGƯỜI -> Bắt buộc phải gắn với 1 giải thưởng (Award)
@Unique('unique_vote_candidate', ['awardId', 'voterId', 'candidateId'])
// Case 2: Bầu cho TIẾT MỤC -> Độc lập, không cần giải thưởng
// (Một user chỉ được vote cho 1 tiết mục cụ thể 1 lần)
@Unique('unique_vote_performance', ['voterId', 'performanceId'])
export class Vote {
  @PrimaryGeneratedColumn()
  id: number;

  // CẬP NHẬT: Cho phép null (để dùng cho trường hợp vote Performance)
  @Column({ name: 'award_id', nullable: true })
  awardId: number | null;

  @Column({ name: 'voter_id' })
  voterId: number;

  @Column({ name: 'candidate_id', nullable: true })
  candidateId: number | null;

  @Column({ name: 'performance_id', nullable: true })
  performanceId: number | null;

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

  @ManyToOne(() => PerformanceEntity, (perf) => perf.votes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'performance_id' })
  performance: PerformanceEntity;
}
