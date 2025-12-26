import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PerformanceEntity } from './performance.entity';
@Entity('user_performances')
export class UserPerformance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'performance_id' })
  performanceId: number;

  // Có thể thêm role nếu cần (ví dụ: 'singer', 'dancer', 'supporter')
  // @Column({ nullable: true })
  // role: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.userPerformances, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => PerformanceEntity, (perf) => perf.userPerformances, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'performance_id' })
  performance: PerformanceEntity;
}
