import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pet } from './entities/pet.entity';
import { BattleLogicService } from './services/battle-logic.service';
import { PetService } from './services/pet.service';
import { MonsterService } from './services/monster.service';
import { PetController } from './controllers/pet.controller';

import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [TypeOrmModule.forFeature([Pet]), forwardRef(() => PaymentModule)],
  controllers: [PetController],
  providers: [BattleLogicService, PetService, MonsterService],
  exports: [BattleLogicService, PetService, MonsterService],
})
export class BattleArenaModule {}
