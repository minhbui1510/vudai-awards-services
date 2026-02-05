import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Payment } from '../../entities/payment.entity';
import { User } from '../../entities/user.entity';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentService {
    constructor(
        @InjectRepository(Payment)
        private paymentRepository: Repository<Payment>,
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    async getStatusByMonth(month: string) {
        const users = await this.userRepository.find({
            order: { name: 'ASC' },
        });

        const payments = await this.paymentRepository.find({
            where: { month },
        });

        // Merge users with their payment status
        return users.map((user) => {
            const payment = payments.find((p) => p.userId === user.id);
            return {
                userId: user.id,
                userName: user.name,
                avatarUrl: user.avatarUrl,
                month,
                amount: payment?.amount || 100000,
                isPaid: payment?.isPaid || false,
                paidAt: payment?.paidAt || null,
                note: payment?.note || '',
            };
        });
    }

    async getYearlyStatus(year: string) {
        const users = await this.userRepository.find({
            order: { name: 'ASC' },
        });

        // Tìm tất cả payment của năm đó
        const payments = await this.paymentRepository.find({
            where: {
                month: Like(`${year}-%`),
            },
        });

        // Map data trả về dạng Grid
        return users.map((user) => {
            const userPayments = payments.filter((p) => p.userId === user.id);

            // Convert list payments to object keyed by month (01..12)
            const paymentsByMonth = {};
            userPayments.forEach(p => {
                const m = p.month.split('-')[1]; // Get "01" from "2024-01"
                paymentsByMonth[m] = {
                    amount: p.amount,
                    isPaid: p.isPaid,
                    paidAt: p.paidAt,
                    note: p.note
                };
            });

            return {
                userId: user.id,
                userName: user.name,
                avatarUrl: user.avatarUrl,
                year,
                payments: paymentsByMonth
            };
        });
    }

    async updatePayment(updateDto: UpdatePaymentDto) {
        const { userId, month, isPaid, note, amount } = updateDto;

        let payment = await this.paymentRepository.findOne({
            where: { userId, month },
        });

        if (!payment) {
            payment = this.paymentRepository.create({
                userId,
                month,
                amount: amount || 100000,
            });
        }

        if (amount !== undefined) {
            payment.amount = amount;
        }

        payment.isPaid = isPaid;
        payment.note = note ?? null;
        payment.paidAt = isPaid ? new Date() : null;

        return await this.paymentRepository.save(payment);
    }
}
