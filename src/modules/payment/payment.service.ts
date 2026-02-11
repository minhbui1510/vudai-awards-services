import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PetService } from '../battle-arena/services/pet.service';
import { Repository, Like } from 'typeorm';
import { Payment } from '../../entities/payment.entity';
import { User } from '../../entities/user.entity';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { BATTLE_ARENA_CONFIG } from '../battle-arena/constants/game-config.constants';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(forwardRef(() => PetService))
    private petService: PetService,
  ) {}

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
        amount: payment?.amount || BATTLE_ARENA_CONFIG.DEFAULT_PAYMENT_AMOUNT,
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
      userPayments.forEach((p) => {
        const m = p.month.split('-')[1]; // Get "01" from "2024-01"
        paymentsByMonth[m] = {
          amount: p.amount,
          isPaid: p.isPaid,
          paidAt: p.paidAt,
          note: p.note,
        };
      });

      return {
        userId: user.id,
        userName: user.name,
        avatarUrl: user.avatarUrl,
        year,
        payments: paymentsByMonth,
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
        amount: amount || BATTLE_ARENA_CONFIG.DEFAULT_PAYMENT_AMOUNT,
      });
    }

    // 1. Lưu lại trạng thái cũ trước khi bị ghi đè để tính Delta
    const oldIsPaid = payment?.isPaid || false;
    const oldAmount = Number(payment?.amount || 0);

    if (amount !== undefined) {
      payment.amount = amount;
    }

    payment.isPaid = isPaid;
    payment.note = note ?? null;
    payment.paidAt = isPaid ? new Date() : null;

    const savedPayment = await this.paymentRepository.save(payment);

    // 2. Logic Delta điểm kỹ năng (Chống gian lận nạp rồi rút)
    const oldPoints = oldIsPaid
      ? Math.floor(oldAmount / BATTLE_ARENA_CONFIG.VND_PER_SKILL_POINT)
      : 0;
    const newPoints = isPaid
      ? Math.floor(
          Number(savedPayment.amount) / BATTLE_ARENA_CONFIG.VND_PER_SKILL_POINT,
        )
      : 0;
    const deltaPoints = newPoints - oldPoints;

    if (deltaPoints !== 0) {
      console.log(
        `[PaymentService] Adjusting points: Delta ${deltaPoints} for User ${userId}`,
      );
      await this.petService.addSkillPoints(String(userId), deltaPoints);
    }

    return savedPayment;
  }

  async calculateTotalPoints(userId: number): Promise<number> {
    const payments = await this.paymentRepository.find({
      where: { userId, isPaid: true },
    });
    const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    return Math.floor(totalAmount / BATTLE_ARENA_CONFIG.VND_PER_SKILL_POINT);
  }
}
