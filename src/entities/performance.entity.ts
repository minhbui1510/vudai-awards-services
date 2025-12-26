import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { UserPerformance } from './user-performance.entity';
import { Vote } from './vote.entity';

@Entity('performances')
export class PerformanceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string; // Tên tiết mục

  @Column({ type: 'text', nullable: true })
  description: string; // Mô tả tiết mục

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relation: Danh sách người tham gia tiết mục này
  @OneToMany(() => UserPerformance, (up) => up.performance)
  userPerformances: UserPerformance[];

  // Relation: Các phiếu bầu cho tiết mục này
  @OneToMany(() => Vote, (vote) => vote.performance)
  votes: Vote[];
}
