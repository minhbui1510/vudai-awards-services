import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Unique,
} from 'typeorm';
import { User } from './user.entity';

@Entity('payments')
@Unique(['user', 'month']) // Mỗi user chỉ có 1 bản ghi payment cho mỗi tháng
export class Payment {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, (user) => user.id)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'user_id' })
    userId: number;

    @Column({ type: 'varchar', length: 7 }) // Định dạng "YYYY-MM"
    month: string;

    @Column({ type: 'decimal', precision: 12, scale: 2, default: 100000 })
    amount: number;

    @Column({ type: 'boolean', default: false })
    isPaid: boolean;

    @Column({ name: 'paid_at', type: 'timestamp', nullable: true })
    paidAt: Date | null;

    @Column({ type: 'text', nullable: true })
    note: string | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
