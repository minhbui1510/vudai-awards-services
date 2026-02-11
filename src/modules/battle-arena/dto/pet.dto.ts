import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePetDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string;

    @ApiProperty()
    @IsString() // Visual Type: 'fire', 'water', 'plant'
    type: string;
}

export class UpdatePetDto {
    @ApiProperty({ description: 'Stat to upgrade: strength, defense, speed' })
    @IsString()
    statToUpgrade: string;
}
export class RenamePetDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string;
}

export class UpdateStatusDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    status: string;
}

export class UpdateBattleCryDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    battleCry: string;
}

export class UpdatePunchlinesDto {
    punchlines: string[];
    battleMoves: string[];
}
