import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

    async updatePayment(updateDto: UpdatePaymentDto) {
        const { userId, month, isPaid, note } = updateDto;

        let payment = await this.paymentRepository.findOne({
            where: { userId, month },
        });

        if (!payment) {
            payment = this.paymentRepository.create({
                userId,
                month,
                amount: 100000,
            });
        }

        payment.isPaid = isPaid;
        payment.note = note ?? null;
        payment.paidAt = isPaid ? new Date() : null;

        return await this.paymentRepository.save(payment);
    }
}
