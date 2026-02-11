import { Injectable, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pet } from '../entities/pet.entity';
import { CreatePetDto, UpdatePetDto } from '../dto/pet.dto';
import { PaymentService } from '../../payment/payment.service';
import { BATTLE_ARENA_CONFIG } from '../constants/game-config.constants';
import { Subject, Observable } from 'rxjs';
import { BattleLogicService } from './battle-logic.service';

@Injectable()
export class PetService {
    constructor(
        @InjectRepository(Pet)
        private petRepository: Repository<Pet>,
        @Inject(forwardRef(() => PaymentService))
        private paymentService: PaymentService,
        private battleLogicService: BattleLogicService,
    ) { }

    private poolUpdateSubject = new Subject<void>();

    getPoolUpdateListener(): Observable<void> {
        return this.poolUpdateSubject.asObservable();
    }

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
        const savedPet = await this.petRepository.save(pet);
        this.poolUpdateSubject.next();
        return savedPet;
    }

    async updateBattleCry(ownerId: string, battleCry: string): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');

        pet.battleCry = battleCry;
        const savedPet = await this.petRepository.save(pet);
        this.poolUpdateSubject.next();
        return savedPet;
    }

    async updatePunchlines(ownerId: string, punchlines: string[], battleMoves: string[]): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');
        if (punchlines.length !== 3 || battleMoves.length !== 3) {
            throw new BadRequestException('Bạn phải setup đúng 3 câu punchline và 3 chiêu thức.');
        }

        pet.punchlines = punchlines;
        pet.battleMoves = battleMoves;
        return this.petRepository.save(pet);
    }

    async resetStats(ownerId: string): Promise<Pet> {
        const pet = await this.getPetByOwner(ownerId);
        if (!pet) throw new BadRequestException('Bạn chưa có Linh Thú.');

        const pointsToReturn = (pet.strength || 0) + (pet.defense || 0) + (pet.speed || 0);

        pet.strength = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
        pet.defense = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
        pet.speed = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
        pet.level = 1;
        pet.skillPoints += pointsToReturn;

        return this.petRepository.save(pet);
    }

    async getBattlePool(excludeOwnerId?: string): Promise<Pet[]> {
        console.log(`Fetching battle pool, excluding: ${excludeOwnerId}`);
        const query = this.petRepository.createQueryBuilder('pet')
            .where('pet.status = :status', { status: 'battle' });

        if (excludeOwnerId) {
            query.andWhere('pet.ownerId != :ownerId', { ownerId: excludeOwnerId });
        }

        const pets = await query
            .orderBy('pet.level', 'DESC')
            .addOrderBy('pet.strength', 'DESC')
            .take(20)
            .getMany();

        console.log(`Found ${pets.length} pets in battle pool`);
        return pets;
    }

    async getLeaderboard(type: 'wins' | 'power'): Promise<Pet[]> {
        const query = this.petRepository.createQueryBuilder('pet');

        if (type === 'wins') {
            query.orderBy('pet.wins', 'DESC')
                .addOrderBy('pet.level', 'DESC');
        } else {
            // Power = level + sum of stats
            query.addSelect('(pet.level * 100 + pet.strength + pet.defense + pet.speed)', 'total_power')
                .orderBy('total_power', 'DESC');
        }

        return query.take(10).getMany();
    }

    async attack(attackerId: string, defenderPetId: string): Promise<any> {
        const attacker = await this.getPetByOwner(attackerId);
        const defender = await this.petRepository.findOne({ where: { id: defenderPetId } });

        if (!attacker || !attacker.punchlines || !attacker.battleMoves) {
            throw new BadRequestException('Bạn chưa setup kỹ năng chiến đấu (Punchlines & Moves).');
        }
        if (!defender) throw new BadRequestException('Đối thủ không tồn tại.');

        // Use defender's preset moves/punchlines or fallback
        const defenderMoves = defender.battleMoves || ['STRENGTH', 'DEFENSE', 'SPEED'];
        const defenderPunchlines = defender.punchlines || ['Hãy xem đây!', 'Đừng hòng!', 'Kết thúc rồi!'];

        const matchResult = this.battleLogicService.simulateMatch(
            attacker.battleMoves as any,
            defenderMoves as any,
            attacker.punchlines,
            defenderPunchlines
        );

        // Update Stats
        if (matchResult.matchWinner === 'player1') {
            attacker.wins += 1;
            attacker.skillPoints += 1;
            defender.losses += 1;

            // Penalty for loser: reduce 1 random stat
            const stats = ['strength', 'defense', 'speed'];
            const statToReduce = stats[Math.floor(Math.random() * stats.length)];
            if (defender[statToReduce] > 0) defender[statToReduce] -= 1;

        } else if (matchResult.matchWinner === 'player2') {
            attacker.losses += 1;
            defender.wins += 1;
            defender.skillPoints += 1;

            const stats = ['strength', 'defense', 'speed'];
            const statToReduce = stats[Math.floor(Math.random() * stats.length)];
            if (attacker[statToReduce] > 0) attacker[statToReduce] -= 1;
        } else {
            attacker.draws += 1;
            defender.draws += 1;
        }

        await this.petRepository.save(attacker);
        await this.petRepository.save(defender);

        this.poolUpdateSubject.next(); // Update pools

        return {
            attacker,
            defender,
            matchResult
        };
    }
}
