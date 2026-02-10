import { Injectable } from '@nestjs/common';

export enum BattleCommand {
    STRENGTH = 'STRENGTH', // Đấm
    DEFENSE = 'DEFENSE',   // Thủ
    SPEED = 'SPEED',       // Tốc
}

export enum BattleResultType {
    WIN = 'WIN',
    LOSS = 'LOSS',
    DRAW = 'DRAW',
}

export interface BattleResult {
    winner: 'player1' | 'player2' | 'draw';
    message: string;
}

@Injectable()
export class BattleLogicService {

    /**
     * Determines the winner based on two commands.
     * Logic:
     * - STRENGTH beats DEFENSE
     * - DEFENSE beats SPEED
     * - SPEED beats STRENGTH
     */
    resolveBattle(cmd1: BattleCommand, cmd2: BattleCommand): BattleResult {
        if (cmd1 === cmd2) {
            return { winner: 'draw', message: 'Hòa! Hai bên cùng ra chiêu giống nhau.' };
        }

        if (
            (cmd1 === BattleCommand.STRENGTH && cmd2 === BattleCommand.DEFENSE) ||
            (cmd1 === BattleCommand.DEFENSE && cmd2 === BattleCommand.SPEED) ||
            (cmd1 === BattleCommand.SPEED && cmd2 === BattleCommand.STRENGTH)
        ) {
            return { winner: 'player1', message: 'Người chơi 1 thắng!' };
        }

        return { winner: 'player2', message: 'Người chơi 2 thắng!' };
    }

    /**
     * Calculates stat changes based on battle result.
     * This logic will be used by the main service to update Pet entities.
     */
    calculateRewards(winnerId: string, loserId: string): { winnerReward: any, loserPenalty: any } {
        // Logic will be handled in the main service updating the entity, 
        // but verify generic rewards here.
        return {
            winnerReward: { skillPoints: 1 },
            loserPenalty: { statReduction: 1 }
        };
    }
}
