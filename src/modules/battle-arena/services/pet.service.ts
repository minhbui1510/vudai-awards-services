import { Injectable, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pet } from '../entities/pet.entity';
import { CreatePetDto, UpdatePetDto } from '../dto/pet.dto';
import { PaymentService } from '../../payment/payment.service';
import { BATTLE_ARENA_CONFIG } from '../constants/game-config.constants';

@Injectable()
export class PetService {
    constructor(
        @InjectRepository(Pet)
        private petRepository: Repository<Pet>,
        @Inject(forwardRef(() => PaymentService))
        private paymentService: PaymentService,
    ) { }

    async getPetByOwner(ownerId: string): Promise<Pet | null> {
        return this.petRepository.findOne({ where: { ownerId } });
    }

    async createPet(ownerId: string, createPetDto: CreatePetDto): Promise<Pet> {
        const existingPet = await this.getPetByOwner(ownerId);
        if (existingPet) {
            throw new BadRequestException('Bạn chỉ được sở hữu 1 Linh Thú duy nhất.');
        }

        // Check for existing payments to convert to initial points
        const initialPoints = await this.paymentService.calculateTotalPoints(Number(ownerId));

        const newPet = this.petRepository.create({
            ...createPetDto,
            ownerId,
            strength: BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE,
            defense: BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE,
            speed: BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE,
            skillPoints: initialPoints // Start with points calculated from payments
        });

        return this.petRepository.save(newPet);
    }

    async upgradeStat(ownerId: string, updatePetDto: UpdatePetDto): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) {
            throw new BadRequestException('Bạn chưa có Linh Thú.');
        }

        if (pet.skillPoints <= 0) {
            throw new BadRequestException('Bạn không đủ điểm kỹ năng để nâng cấp (Cần nạp hoặc chiến thắng để có điểm).');
        }

        const stat = updatePetDto.statToUpgrade.toLowerCase();
        if (!['strength', 'defense', 'speed'].includes(stat)) {
            throw new BadRequestException('Chỉ số không hợp lệ (strength, defense, speed)');
        }

        // 1. Kiểm tra xem có đủ điều kiện lên cấp không (tất cả chỉ số >= giới hạn hiện tại)
        let currentLimit = pet.level * BATTLE_ARENA_CONFIG.STAT_LIMIT_PER_LEVEL;
        if (pet.strength >= currentLimit && pet.defense >= currentLimit && pet.speed >= currentLimit) {
            pet.level += 1;
            currentLimit = pet.level * BATTLE_ARENA_CONFIG.STAT_LIMIT_PER_LEVEL; // Cập nhật giới hạn mới
        }

        // 2. Sau khi đã (có thể) lên cấp, kiểm tra lại giới hạn của chỉ số muốn nâng
        if (pet[stat] >= currentLimit) {
            throw new BadRequestException(`Chỉ số ${stat} đã đạt giới hạn của Level ${pet.level} (${currentLimit}). Hãy nâng đều các chỉ số khác để lên cấp!`);
        }

        pet[stat] += 1;
        pet.skillPoints -= 1;

        // 3. Kiểm tra lại lần nữa nếu việc nâng này giúp lên cấp ngay lập tức
        if (pet.strength >= currentLimit && pet.defense >= currentLimit && pet.speed >= currentLimit) {
            pet.level += 1;
        }

        return this.petRepository.save(pet);
    }

    async repayDebt(ownerId: string, statToReduce: string): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');
        if (pet.skillPoints >= 0) throw new BadRequestException('Bạn không nợ điểm kỹ năng.');

        const stat = statToReduce.toLowerCase();
        if (['strength', 'defense', 'speed'].includes(stat)) {
            if (pet[stat] <= 0) throw new BadRequestException('Chỉ số đã về 0, không thể giảm thêm.');
            pet[stat] -= 1;
            pet.skillPoints += 1;
        } else {
            throw new BadRequestException('Chỉ số không hợp lệ.');
        }

        return this.petRepository.save(pet);
    }

    async addSkillPoints(ownerId: string, points: number): Promise<void> {
        console.log(`[PetService] Adding ${points} points to owner ${ownerId}`);
        const pet = await this.getPetByOwner(ownerId);
        if (pet) {
            pet.skillPoints += points;
            await this.petRepository.save(pet);
        }
    }

    async renamePet(ownerId: string, name: string): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');

        pet.name = name;
        return this.petRepository.save(pet);
    }

    async updateStatus(ownerId: string, status: string): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');

        if (!['rest', 'battle'].includes(status)) {
            throw new BadRequestException('Trạng thái không hợp lệ (rest, battle)');
        }

        pet.status = status;
        return this.petRepository.save(pet);
    }
}
