import { Injectable } from '@nestjs/common';
import { BattleCommand } from './battle-logic.service';

export interface Monster {
  id: string;
  name: string;
  animal: string;
  element: string;
  level: number;
  strength: number;
  defense: number;
  speed: number;
  battleMoves: BattleCommand[];
  punchlines: string[];
  isBoss?: boolean;
}

@Injectable()
export class MonsterService {
  private animals = [
    'Hổ',
    'Rồng',
    'Sói',
    'Gấu',
    'Chim Ưng',
    'Bọ Cạp',
    'Rắn',
    'Voi',
    'Khỉ',
    'Lợn Rừng',
  ];
  private elements = ['Hỏa', 'Thủy', 'Mộc', 'Kim'];

  generateMonstersByTier(tier: number, count = 10): Monster[] {
    const monsters: Monster[] = [];

    // Giới hạn tier từ 1 đến 5, mỗi tier tương ứng với 1 cấp độ
    const level = Math.max(1, Math.min(5, tier));

    // Con đầu tiên luôn là Boss
    monsters.push(this.createMonsterAtLevel(level, true));

    for (let i = 1; i < count; i++) {
      monsters.push(this.createMonsterAtLevel(level, false));
    }
    return monsters;
  }

  createMonsterAtLevel(level: number, isBoss = false): Monster {
    const animal =
      this.animals[Math.floor(Math.random() * this.animals.length)];
    const element =
      this.elements[Math.floor(Math.random() * this.elements.length)];

    // Stats based on level (Level 1 max is 10, Level 5 max is 30)
    // Boss stats are boosted (+5 max stat)
    const maxStat = 5 + level * 5 + (isBoss ? 5 : 0);

    // Stats random from (maxStat - 2) to maxStat
    const strength = maxStat - Math.floor(Math.random() * 3);
    const defense = maxStat - Math.floor(Math.random() * 3);
    const speed = maxStat - Math.floor(Math.random() * 3);

    const moves = [
      BattleCommand.STRENGTH,
      BattleCommand.DEFENSE,
      BattleCommand.SPEED,
    ];
    // Shuffle moves for AI logic
    const battleMoves = [...moves].sort(() => Math.random() - 0.5);

    return {
      id: `monster-${Math.random().toString(36).substring(2, 11)}`,
      name: isBoss
        ? `[BOSS] ${animal} ${element} CHÚA`
        : `${animal} ${element} Cấp ${level}`,
      animal,
      element,
      level,
      strength,
      defense,
      speed,
      battleMoves,
      isBoss,
      punchlines: isBoss
        ? [
            'Ngươi nghĩ có thể đánh bại ta sao?',
            'Sức mạnh tối thượng sẽ nghiền nát ngươi!',
            'Hãy diện kiến cái chết!',
          ]
        : [
            'Gừ... ngươi không thể thoát!',
            'Quỳ xuống dưới chân ta!',
            'Sức mạnh của tự nhiên là vô hạn!',
          ],
    };
  }
}
