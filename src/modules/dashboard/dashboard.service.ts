import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Payment } from '../../entities/payment.entity';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Payment)
        private paymentRepository: Repository<Payment>,
    ) { }

    async getStats() {
        const totalUsers = await this.userRepository.count();

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const paidThisMonth = await this.paymentRepository.count({
            where: [
                {
                    paidAt: MoreThanOrEqual(startOfMonth),
                    isPaid: true,
                },
                {
                    updatedAt: MoreThanOrEqual(startOfMonth),
                    isPaid: true,
                }
            ],
        });

        const { sum } = await this.paymentRepository
            .createQueryBuilder('payment')
            .select('SUM(payment.amount)', 'sum')
            .where('payment.isPaid = :isPaid', { isPaid: true })
            .getRawOne();

        return {
            totalUsers,
            paidThisMonth,
            totalFunds: Number(sum || 0),
        };
    }

    async getActivities() {
        // Recent Users
        const recentUsers = await this.userRepository.find({
            order: { createdAt: 'DESC' },
            take: 5,
        });

        // Recent Payments
        const recentPayments = await this.paymentRepository.find({
            where: { isPaid: true },
            order: { paidAt: 'DESC' },
            relations: ['user'],
            take: 5,
        });

        const activities = [
            ...recentUsers.map(u => ({
                id: u.id,
                action: 'USER',
                description: `Thành viên mới gia nhập: ${u.name}`,
                createdAt: u.createdAt,
            })),
            ...recentPayments.map(p => ({
                id: p.id,
                action: 'PAYMENT',
                description: `${p.user.name} vừa đóng quỹ tháng ${p.month}`,
                createdAt: p.paidAt || p.updatedAt,
            })),
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10);

        return activities;
    }
}
