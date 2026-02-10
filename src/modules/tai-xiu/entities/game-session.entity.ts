
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum GameSessionStatus {
    BETTING = 'betting', // Đang cho phép đặt cược
    CALCULATING = 'calculating', // Đang lắc và tính kết quả
    FINISHED = 'finished', // Đã hoàn thành
}

@Entity('game_sessions')
export class GameSession {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: 'start_time' })
    startTime: Date;

    @Column({ name: 'end_time', type: 'timestamp', nullable: true })
    endTime: Date;

    @Column({ name: 'dice_1', type: 'int', nullable: true })
    dice1: number;

    @Column({ name: 'dice_2', type: 'int', nullable: true })
    dice2: number;

    @Column({ name: 'dice_3', type: 'int', nullable: true })
    dice3: number;

    @Column({ name: 'total_point', type: 'int', nullable: true })
    totalPoint: number;

    @Column({
        type: 'enum',
        enum: GameSessionStatus,
        default: GameSessionStatus.BETTING,
    })
    status: GameSessionStatus;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
