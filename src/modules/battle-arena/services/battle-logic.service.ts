import { Injectable } from '@nestjs/common';

export enum BattleCommand {
  STRENGTH = 'STRENGTH', // Đấm
  DEFENSE = 'DEFENSE', // Thủ
  SPEED = 'SPEED', // Tốc
}

export enum BattleResultType {
  WIN = 'WIN',
  LOSS = 'LOSS',
  DRAW = 'DRAW',
}

export interface RoundResult {
  round: number;
  player1Move: BattleCommand;
  player2Move: BattleCommand;
  winner: 'player1' | 'player2' | 'draw';
  player1Punchline?: string;
  player2Punchline?: string;
}

export interface MatchResult {
  rounds: RoundResult[];
  matchWinner: 'player1' | 'player2' | 'draw';
  player1Score: number;
  player2Score: number;
}

@Injectable()
export class BattleLogicService {
  resolveRound(
    cmd1: BattleCommand,
    cmd2: BattleCommand,
    p1Stats: { strength: number; defense: number; speed: number },
    p2Stats: { strength: number; defense: number; speed: number },
  ): 'player1' | 'player2' | 'draw' {
    // 1. Trường hợp ra chiêu khác nhau: Tính theo tương khắc Kéo-Búa-Bao
    if (cmd1 !== cmd2) {
      if (
        (cmd1 === BattleCommand.STRENGTH && cmd2 === BattleCommand.DEFENSE) ||
        (cmd1 === BattleCommand.DEFENSE && cmd2 === BattleCommand.SPEED) ||
        (cmd1 === BattleCommand.SPEED && cmd2 === BattleCommand.STRENGTH)
      ) {
        return 'player1';
      }
      return 'player2';
    }

    // 2. Trường hợp ra chiêu giống nhau: So sánh chỉ số (Tie-breaker)
    let stat1 = 0;
    let stat2 = 0;

    if (cmd1 === BattleCommand.STRENGTH) {
      stat1 = p1Stats.strength;
      stat2 = p2Stats.strength;
    } else if (cmd1 === BattleCommand.DEFENSE) {
      stat1 = p1Stats.defense;
      stat2 = p2Stats.defense;
    } else {
      stat1 = p1Stats.speed;
      stat2 = p2Stats.speed;
    }

    if (stat1 > stat2) return 'player1';
    if (stat2 > stat1) return 'player2';
    return 'draw';
  }

  simulateMatch(
    p1Moves: BattleCommand[],
    p2Moves: BattleCommand[],
    p1Stats: { strength: number; defense: number; speed: number },
    p2Stats: { strength: number; defense: number; speed: number },
    p1Punchlines: string[] = [],
    p2Punchlines: string[] = [],
  ): MatchResult {
    const rounds: RoundResult[] = [];
    let p1Score = 0;
    let p2Score = 0;

    for (let i = 0; i < 3; i++) {
      const winner = this.resolveRound(
        p1Moves[i],
        p2Moves[i],
        p1Stats,
        p2Stats,
      );
      if (winner === 'player1') p1Score++;
      if (winner === 'player2') p2Score++;

      rounds.push({
        round: i + 1,
        player1Move: p1Moves[i],
        player2Move: p2Moves[i],
        winner,
        player1Punchline: p1Punchlines[i],
        player2Punchline: p2Punchlines[i],
      });
    }

    let matchWinner: 'player1' | 'player2' | 'draw' = 'draw';
    if (p1Score > p2Score) matchWinner = 'player1';
    else if (p2Score > p1Score) matchWinner = 'player2';

    return {
      rounds,
      matchWinner,
      player1Score: p1Score,
      player2Score: p2Score,
    };
  }
}
