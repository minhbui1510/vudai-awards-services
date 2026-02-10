
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../../entities/user.entity';
import { GameSession } from './game-session.entity';

export enum BetType {
    TAI = 'tai', // Tài
    XIU = 'xiu', // Xỉu
}

export enum BetStatus {
    PENDING = 'pending', // Đang chờ kết quả
    WON = 'won', // Thắng
    LOST = 'lost', // Thua
}

@Entity('bets')
export class Bet {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { eager: false })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => GameSession, { eager: false })
    @JoinColumn({ name: 'session_id' })
    session: GameSession;

    @Column({ name: 'bet_type', type: 'enum', enum: BetType })
    betType: BetType;

    @Column({ type: 'decimal', precision: 15, scale: 2 })
    amount: number;

    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    payout: number;

    @Column({
        type: 'enum',
        enum: BetStatus,
        default: BetStatus.PENDING,
    })
    status: BetStatus;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
