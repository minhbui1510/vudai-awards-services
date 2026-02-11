import {
  Injectable,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pet } from '../entities/pet.entity';
import { CreatePetDto, UpdatePetDto } from '../dto/pet.dto';
import { PaymentService } from '../../payment/payment.service';
import { BATTLE_ARENA_CONFIG } from '../constants/game-config.constants';
import { Subject, Observable } from 'rxjs';
import {
  BattleLogicService,
  BattleCommand,
  MatchResult,
} from './battle-logic.service';
import { MonsterService, Monster } from './monster.service';

@Injectable()
export class PetService {
  constructor(
    @InjectRepository(Pet)
    private petRepository: Repository<Pet>,
    @Inject(forwardRef(() => PaymentService))
    private paymentService: PaymentService,
    private battleLogicService: BattleLogicService,
    private monsterService: MonsterService,
  ) {}

  private poolUpdateSubject = new Subject<void>();

  // Use a map to cache monsters by tier: tierId -> Map<monsterId, Monster>
  private monsterCache = new Map<number, Map<string, Monster>>();

  getMonsterFarm(ownerId: string, tier: number = 1): Monster[] {
    const monsters = this.monsterService.generateMonstersByTier(tier);

    // Cache monsters for this tier
    let tierCache = this.monsterCache.get(tier);
    if (!tierCache) {
      tierCache = new Map<string, Monster>();
      this.monsterCache.set(tier, tierCache);
    }

    tierCache.clear();
    monsters.forEach((m) => tierCache.set(m.id, m));

    return monsters;
  }

  async attackMonster(
    attackerId: string,
    monsterId: string,
    tier: number = 1,
    customMoves?: string[],
  ): Promise<{ attacker: Pet; monster: Monster; matchResult: MatchResult }> {
    const attacker = await this.getPetByOwner(attackerId);
    const tierCache = this.monsterCache.get(tier);
    const monster = tierCache?.get(monsterId);

    if (!attacker) throw new BadRequestException('Bạn chưa có Linh Thú.');
    if (!monster)
      throw new BadRequestException('Quái vật không tồn tại hoặc đã biến mất.');

    const attackerMoves = (customMoves ||
      attacker.battleMoves || [
        BattleCommand.STRENGTH,
        BattleCommand.DEFENSE,
        BattleCommand.SPEED,
      ]) as BattleCommand[];

    const matchResult = this.battleLogicService.simulateMatch(
      attackerMoves,
      monster.battleMoves,
      {
        strength: attacker.strength,
        defense: attacker.defense,
        speed: attacker.speed,
      },
      {
        strength: monster.strength,
        defense: monster.defense,
        speed: monster.speed,
      },
      attacker.punchlines,
      monster.punchlines,
    );

    // Update Stats
    if (matchResult.matchWinner === 'player1') {
      attacker.wins += 1;
      attacker.skillPoints += monster.isBoss ? 2 : 1; // Reward for winning (Boss gets 2, Normal gets 1)
    } else if (matchResult.matchWinner === 'player2') {
      attacker.losses += 1;
      const stats = ['strength', 'defense', 'speed'];
      const statToReduce = stats[Math.floor(Math.random() * stats.length)];
      if (attacker[statToReduce] > 0) attacker[statToReduce] -= 1;
    } else {
      attacker.draws += 1;
    }

    await this.petRepository.save(attacker);

    // Remove monster after attack so it can't be farmed repeatedly in that tier
    tierCache?.delete(monsterId);

    return {
      attacker,
      monster,
      matchResult,
    };
  }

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
    const initialPoints = await this.paymentService.calculateTotalPoints(
      Number(ownerId),
    );

    const pet = this.petRepository.create({
      ...createPetDto,
      ownerId,
      skillPoints: initialPoints,
    });
    return this.petRepository.save(pet).then((newPet) => {
      this.poolUpdateSubject.next();
      return newPet;
    });
  }

  async updatePet(
    ownerId: string,
    updatePetDto: UpdatePetDto,
  ): Promise<Pet | null> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    Object.assign(pet, updatePetDto);
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async addSkillPoints(ownerId: string, amount: number): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    pet.skillPoints += amount;
    return this.petRepository.save(pet);
  }

  async upgradeStat(
    ownerId: string,
    stat: 'strength' | 'defense' | 'speed',
  ): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    if (pet.skillPoints <= 0) {
      throw new BadRequestException('Bạn không đủ điểm kỹ năng.');
    }

    pet[stat] += 1;
    pet.skillPoints -= 1;
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async updateStatus(ownerId: string, status: string): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    pet.status = status;
    pet.isJoiningPool = status === 'battle';
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async repayDebt(ownerId: string, stat: string): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    if (pet[stat] <= BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE) {
      throw new BadRequestException('Chỉ số đã ở mức tối thiểu.');
    }

    pet[stat] -= 1;
    pet.skillPoints += 1;
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async updatePunchlines(
    ownerId: string,
    punchlines: string[],
    battleMoves: string[],
  ): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    if (punchlines.length !== 3) {
      throw new BadRequestException('Bạn phải nhập đúng 3 câu khiêu khích.');
    }

    if (battleMoves.length !== 3) {
      throw new BadRequestException('Bạn phải chọn đúng 3 chiêu thức.');
    }

    pet.punchlines = punchlines;
    pet.battleMoves = battleMoves as BattleCommand[];
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async updateBattleCry(ownerId: string, battleCry: string): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    pet.battleCry = battleCry;
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async resetStats(ownerId: string): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');

    const totalStats =
      pet.strength +
      pet.defense +
      pet.speed -
      3 * BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
    pet.skillPoints += totalStats;
    pet.strength = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
    pet.defense = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;
    pet.speed = BATTLE_ARENA_CONFIG.INITIAL_STAT_VALUE;

    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }

  async getBattlePool(): Promise<Pet[]> {
    return this.petRepository.find({
      where: { isJoiningPool: true },
      order: { updatedAt: 'DESC' },
    });
  }

  async getLeaderboard(sortBy: 'wins' | 'power' = 'power'): Promise<Pet[]> {
    if (sortBy === 'wins') {
      return this.petRepository.find({
        order: { wins: 'DESC' },
        take: 50,
      });
    } else {
      // Sort by total stats (power)
      const pets = await this.petRepository.find();
      return pets
        .sort(
          (a, b) =>
            b.strength +
            b.defense +
            b.speed -
            (a.strength + a.defense + a.speed),
        )
        .slice(0, 50);
    }
  }

  async attack(
    attackerId: string,
    defenderId: string,
    customMoves?: string[],
  ): Promise<{ attacker: Pet; defender: Pet; matchResult: MatchResult }> {
    const attacker = await this.getPetByOwner(attackerId);
    const defender = await this.petRepository.findOne({
      where: { id: defenderId },
    });

    if (!attacker) throw new BadRequestException('Bạn chưa có Linh Thú.');
    if (!defender) throw new BadRequestException('Đối thủ không tồn tại.');
    if (attacker.id === defender.id)
      throw new BadRequestException('Không thể tự tấn công chính mình.');

    const attackerMoves = (customMoves ||
      attacker.battleMoves || [
        BattleCommand.STRENGTH,
        BattleCommand.DEFENSE,
        BattleCommand.SPEED,
      ]) as BattleCommand[];

    const defenderMoves = (defender.battleMoves || [
      BattleCommand.STRENGTH,
      BattleCommand.DEFENSE,
      BattleCommand.SPEED,
    ]) as BattleCommand[];

    const matchResult = this.battleLogicService.simulateMatch(
      attackerMoves,
      defenderMoves,
      {
        strength: attacker.strength,
        defense: attacker.defense,
        speed: attacker.speed,
      },
      {
        strength: defender.strength,
        defense: defender.defense,
        speed: defender.speed,
      },
      attacker.punchlines,
      defender.punchlines,
    );

    // Update Stats
    if (matchResult.matchWinner === 'player1') {
      attacker.wins += 1;
      defender.losses += 1;
      attacker.skillPoints += 1;
      // Reduce random stat of defender
      const stats = ['strength', 'defense', 'speed'];
      const statToReduce = stats[Math.floor(Math.random() * stats.length)];
      if (defender[statToReduce] > 0) defender[statToReduce] -= 1;
    } else if (matchResult.matchWinner === 'player2') {
      attacker.losses += 1;
      defender.wins += 1;
      defender.skillPoints += 1;
      // Reduce random stat of attacker
      const stats = ['strength', 'defense', 'speed'];
      const statToReduce = stats[Math.floor(Math.random() * stats.length)];
      if (attacker[statToReduce] > 0) attacker[statToReduce] -= 1;
    } else {
      attacker.draws += 1;
      defender.draws += 1;
    }

    await this.petRepository.save([attacker, defender]);
    this.poolUpdateSubject.next();

    return {
      attacker,
      defender,
      matchResult,
    };
  }

  async renamePet(ownerId: string, name: string): Promise<Pet> {
    const pet = await this.getPetByOwner(ownerId);
    if (!pet) throw new BadRequestException('Linh Thú không tồn tại.');
    pet.name = name;
    const updated = await this.petRepository.save(pet);
    this.poolUpdateSubject.next();
    return updated;
  }
}
