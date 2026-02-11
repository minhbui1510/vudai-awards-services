import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  UseGuards,
  Req,
  Query,
  Sse,
  MessageEvent,
  Param,
} from '@nestjs/common';
import { map, switchMap, from, startWith, Observable } from 'rxjs';
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: {
    userId: string;
  };
}
import { PetService } from '../services/pet.service';
import {
  CreatePetDto,
  UpdatePetDto,
  RenamePetDto,
  UpdateStatusDto,
  UpdateBattleCryDto,
  UpdatePunchlinesDto,
} from '../dto/pet.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Battle Arena')
@Controller('battle-arena/pets')
@ApiBearerAuth()
export class PetController {
  constructor(private readonly petService: PetService) {}

  @Sse('pool-stream')
  poolStream(): Observable<MessageEvent> {
    return this.petService.getPoolUpdateListener().pipe(
      startWith(null), // Send initial update
      switchMap(() => from(this.petService.getBattlePool())),
      map((pets) => ({ data: pets }) as MessageEvent),
    );
  }

  @Get('battle-pool')
  @UseGuards(AuthGuard('jwt'))
  async getBattlePool() {
    return this.petService.getBattlePool();
  }

  @Get('leaderboard')
  async getLeaderboard(@Query('type') type: 'wins' | 'power' = 'power') {
    return this.petService.getLeaderboard(type);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async getMyPet(@Req() req: RequestWithUser) {
    const userId = req.user.userId;
    const pet = await this.petService.getPetByOwner(userId);
    if (!pet) return { pet: null };
    return { pet };
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async createPet(
    @Req() req: RequestWithUser,
    @Body() createPetDto: CreatePetDto,
  ) {
    const userId = req.user.userId;
    return this.petService.createPet(userId, createPetDto);
  }

  @Put('upgrade')
  @UseGuards(AuthGuard('jwt'))
  // TODO: Verify payment
  async upgradePet(
    @Req() req: RequestWithUser,
    @Body() updatePetDto: UpdatePetDto,
  ) {
    const userId = req.user.userId;
    return this.petService.upgradeStat(userId, updatePetDto.statToUpgrade);
  }

  @Put('repay-debt')
  @UseGuards(AuthGuard('jwt'))
  async repayDebt(
    @Req() req: RequestWithUser,
    @Body() updatePetDto: UpdatePetDto,
  ) {
    const userId = req.user.userId;
    return this.petService.repayDebt(userId, updatePetDto.statToUpgrade);
  }

  @Put('rename')
  @UseGuards(AuthGuard('jwt'))
  async renamePet(
    @Req() req: RequestWithUser,
    @Body() renamePetDto: RenamePetDto,
  ) {
    const userId = req.user.userId;
    return this.petService.renamePet(userId, renamePetDto.name);
  }

  @Put('status')
  @UseGuards(AuthGuard('jwt'))
  async updateStatus(
    @Req() req: RequestWithUser,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const userId = req.user.userId;
    return this.petService.updateStatus(userId, updateStatusDto.status);
  }

  @Put('battle-cry')
  @UseGuards(AuthGuard('jwt'))
  async updateBattleCry(
    @Req() req: RequestWithUser,
    @Body() updateBattleCryDto: UpdateBattleCryDto,
  ) {
    const userId = req.user.userId;
    return this.petService.updateBattleCry(
      userId,
      updateBattleCryDto.battleCry,
    );
  }

  @Put('punchlines')
  @UseGuards(AuthGuard('jwt'))
  async updatePunchlines(
    @Req() req: RequestWithUser,
    @Body() updatePunchlinesDto: UpdatePunchlinesDto,
  ) {
    const userId = req.user.userId;
    return this.petService.updatePunchlines(
      userId,
      updatePunchlinesDto.punchlines,
      updatePunchlinesDto.battleMoves,
    );
  }

  @Put('reset-stats')
  @UseGuards(AuthGuard('jwt'))
  async resetStats(@Req() req: RequestWithUser) {
    const userId = req.user.userId;
    return this.petService.resetStats(userId);
  }

  @Post('attack/:targetPetId')
  @UseGuards(AuthGuard('jwt'))
  async attack(
    @Req() req: RequestWithUser,
    @Param('targetPetId') targetPetId: string,
    @Body('moves') moves?: string[],
  ) {
    const userId = req.user.userId;
    return this.petService.attack(userId, targetPetId, moves);
  }

  @Get('monster-farm')
  @UseGuards(AuthGuard('jwt'))
  getMonsterFarm(@Req() req: RequestWithUser, @Query('tier') tier?: string) {
    const userId = req.user.userId;
    return this.petService.getMonsterFarm(userId, tier ? parseInt(tier) : 1);
  }

  @Post('attack-monster/:monsterId')
  @UseGuards(AuthGuard('jwt'))
  async attackMonster(
    @Req() req: RequestWithUser,
    @Param('monsterId') monsterId: string,
    @Body('moves') moves?: string[],
    @Body('tier') tier?: number,
  ) {
    const userId = req.user.userId;
    return this.petService.attackMonster(userId, monsterId, tier, moves);
  }
}
