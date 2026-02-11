import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Vote } from './vote.entity';
import { UserPerformance } from './user-performance.entity';

export enum Role {
  ADMIN = 'admin',
  USER = 'user',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.USER,
  })
  role: Role;

  @Column()
  name: string;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl: string;

  @Column({
    name: 'balance',
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  balance: number;

  @Column({ name: 'password', length: 255, nullable: true, select: false })
  password?: string;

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
