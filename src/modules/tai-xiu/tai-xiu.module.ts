
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSession } from './entities/game-session.entity';
import { Bet } from './entities/bet.entity';
import { User } from '../../entities/user.entity';
import { TaiXiuService } from './tai-xiu.service';
import { TaiXiuGateway } from './tai-xiu.gateway';
import { TaiXiuController } from './tai-xiu.controller';

@Module({
    imports: [TypeOrmModule.forFeature([GameSession, Bet, User])],
    controllers: [TaiXiuController],
    providers: [TaiXiuService, TaiXiuGateway],
    exports: [TaiXiuService],
})
export class TaiXiuModule { }
