import { Controller, Get, Post, Body, Put, UseGuards, Req } from '@nestjs/common';
import { PetService } from '../services/pet.service';
import { CreatePetDto, UpdatePetDto, RenamePetDto, UpdateStatusDto } from '../dto/pet.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Battle Arena')
@Controller('battle-arena/pets')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class PetController {
    constructor(private readonly petService: PetService) { }

    @Get('me')
    async getMyPet(@Req() req) {
        const userId = req.user.userId;
        const pet = await this.petService.getPetByOwner(userId);
        if (!pet) return { pet: null };
        return { pet };
    }

    @Post()
    async createPet(@Req() req, @Body() createPetDto: CreatePetDto) {
        const userId = req.user.userId;
        return this.petService.createPet(userId, createPetDto);
    }

    @Put('upgrade')
    // TODO: Verify payment
    async upgradePet(@Req() req, @Body() updatePetDto: UpdatePetDto) {
        const userId = req.user.userId;
        return this.petService.upgradeStat(userId, updatePetDto);
    }

    @Put('repay-debt')
    async repayDebt(@Req() req, @Body() updatePetDto: UpdatePetDto) {
        const userId = req.user.userId;
        return this.petService.repayDebt(userId, updatePetDto.statToUpgrade);
    }

    @Put('rename')
    async renamePet(@Req() req, @Body() renamePetDto: RenamePetDto) {
        const userId = req.user.userId;
        return this.petService.renamePet(userId, renamePetDto.name);
    }

    @Put('status')
    async updateStatus(@Req() req, @Body() updateStatusDto: UpdateStatusDto) {
        const userId = req.user.userId;
        return this.petService.updateStatus(userId, updateStatusDto.status);
    }
}
